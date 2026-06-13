const originalFetch = window.fetch;

window.fetch = async function(...args) {
  const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || '');
  
  // We only intercept GET /backend-api/conversation/[uuid]
  if (url.includes('/backend-api/conversation/') && !url.includes('/messages') && !url.includes('/status')) {
    const settingsStr = localStorage.getItem('crl_settings');
    if (settingsStr) {
      try {
        const settings = JSON.parse(settingsStr);
        if (settings.enabled !== false && settings.engine === 'api' && settings.mode && settings.mode !== 'none') {
           const response = await originalFetch.apply(this, args);
           const cloned = response.clone();
           try {
             const data = await cloned.json();
             const truncatedData = truncateConversation(data, settings.mode, settings.visibleOffset || 0);
             return new Response(JSON.stringify(truncatedData), {
               status: response.status,
               statusText: response.statusText,
               headers: response.headers
             });
           } catch(e) {
             console.error('Chatgpt Render Lite API Intercept Error:', e);
           }
        }
      } catch(e) {}
    }
  }
  
  return originalFetch.apply(this, args);
};

// ----------------------------------------------------
// SSR Data Interceptor (Remix / Next.js)
// ----------------------------------------------------
function processSSRData(dataNode) {
  const settingsStr = localStorage.getItem('crl_settings');
  if (!settingsStr) return dataNode;
  try {
    const settings = JSON.parse(settingsStr);
    if (settings.enabled !== false && settings.engine === 'api' && settings.mode && settings.mode !== 'none') {
      return truncateConversation(dataNode, settings.mode, settings.visibleOffset || 0);
    }
  } catch(e) {}
  return dataNode;
}

// Intercept Remix Context (ChatGPT uses Remix now)
let _remixContext;
Object.defineProperty(window, '__remixContext', {
  get() { return _remixContext; },
  set(val) {
    try {
      if (val && val.state && val.state.loaderData) {
        const loaderData = val.state.loaderData;
        for (const key in loaderData) {
           const data = loaderData[key];
           if (data && data.serverResponse && data.serverResponse.data && data.serverResponse.data.mapping) {
              data.serverResponse.data = processSSRData(data.serverResponse.data);
           } else if (data && data.data && data.data.mapping) { // Fallback alternative format
              data.data = processSSRData(data.data);
           }
        }
      }
    } catch(e) {
      console.error('Chatgpt Render Lite SSR Intercept Error (Remix):', e);
    }
    _remixContext = val;
  },
  configurable: true,
  enumerable: true
});

// Intercept Next.js Data (Legacy fallback)
let _nextData;
Object.defineProperty(window, '__NEXT_DATA__', {
  get() { return _nextData; },
  set(val) {
    try {
      if (val && val.props && val.props.pageProps && val.props.pageProps.serverResponse && val.props.pageProps.serverResponse.data) {
         if(val.props.pageProps.serverResponse.data.mapping) {
           val.props.pageProps.serverResponse.data = processSSRData(val.props.pageProps.serverResponse.data);
         }
      }
    } catch(e) {
      console.error('Chatgpt Render Lite SSR Intercept Error (Next):', e);
    }
    _nextData = val;
  },
  configurable: true,
  enumerable: true
});

const MODE_PRESETS = {
  focus: { pairs: 1 },
  coding: { pairs: 4 },
  reading: { pairs: 10 },
  ultra: { turns: 1 }
};

function truncateConversation(data, mode, offset) {
  if (!data || !data.mapping || !data.current_node) return data;
  
  const preset = MODE_PRESETS[mode];
  if (!preset) return data;

  // Trace the path from current_node up to root
  const path = [];
  let curr = data.current_node;
  while(curr && data.mapping[curr]) {
    path.unshift(curr); // path[0] is root, path[path.length-1] is leaf
    curr = data.mapping[curr].parent;
  }
  
  // Determine how many nodes we want to KEEP from the bottom
  let keepCount = 0;
  if (preset.pairs) {
    keepCount = (preset.pairs + offset) * 2;
  } else if (preset.turns) {
    keepCount = preset.turns + (offset * 2);
  }
  
  // Always keep at least 1 node
  keepCount = Math.max(1, keepCount);
  
  const startIndex = Math.max(1, path.length - keepCount); 
  
  const keptNodes = new Set(path.slice(startIndex));
  keptNodes.add(path[0]); // keep root (system prompt)
  
  // Re-link the top-most kept node to the root node
  if (startIndex > 1 && data.mapping[path[startIndex]] && data.mapping[path[0]]) {
    data.mapping[path[startIndex]].parent = path[0];
    data.mapping[path[0]].children = [path[startIndex]];
  }
  
  // Filter mapping
  const newMapping = {};
  for (const id of keptNodes) {
    if (data.mapping[id]) {
      newMapping[id] = data.mapping[id];
      // Clean up children of kept nodes to only contain children that we kept
      if (newMapping[id].children) {
        newMapping[id].children = newMapping[id].children.filter(childId => keptNodes.has(childId));
      }
    }
  }
  
  data.mapping = newMapping;
  return data;
}
