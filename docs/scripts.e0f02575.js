// modules are defined as an array
// [ module function, map of requires ]
//
// map of requires is short require name -> numeric require
//
// anything defined in a previous bundle is accessed via the
// orig method which is the require for previous bundles
parcelRequire = (function (modules, cache, entry, globalName) {
  // Save the require from previous bundle to this closure if any
  var previousRequire = typeof parcelRequire === 'function' && parcelRequire;
  var nodeRequire = typeof require === 'function' && require;

  function newRequire(name, jumped) {
    if (!cache[name]) {
      if (!modules[name]) {
        // if we cannot find the module within our internal map or
        // cache jump to the current global require ie. the last bundle
        // that was added to the page.
        var currentRequire = typeof parcelRequire === 'function' && parcelRequire;
        if (!jumped && currentRequire) {
          return currentRequire(name, true);
        }

        // If there are other bundles on this page the require from the
        // previous one is saved to 'previousRequire'. Repeat this as
        // many times as there are bundles until the module is found or
        // we exhaust the require chain.
        if (previousRequire) {
          return previousRequire(name, true);
        }

        // Try the node require function if it exists.
        if (nodeRequire && typeof name === 'string') {
          return nodeRequire(name);
        }

        var err = new Error('Cannot find module \'' + name + '\'');
        err.code = 'MODULE_NOT_FOUND';
        throw err;
      }

      localRequire.resolve = resolve;
      localRequire.cache = {};

      var module = cache[name] = new newRequire.Module(name);

      modules[name][0].call(module.exports, localRequire, module, module.exports, this);
    }

    return cache[name].exports;

    function localRequire(x){
      return newRequire(localRequire.resolve(x));
    }

    function resolve(x){
      return modules[name][1][x] || x;
    }
  }

  function Module(moduleName) {
    this.id = moduleName;
    this.bundle = newRequire;
    this.exports = {};
  }

  newRequire.isParcelRequire = true;
  newRequire.Module = Module;
  newRequire.modules = modules;
  newRequire.cache = cache;
  newRequire.parent = previousRequire;
  newRequire.register = function (id, exports) {
    modules[id] = [function (require, module) {
      module.exports = exports;
    }, {}];
  };

  var error;
  for (var i = 0; i < entry.length; i++) {
    try {
      newRequire(entry[i]);
    } catch (e) {
      // Save first error but execute all entries
      if (!error) {
        error = e;
      }
    }
  }

  if (entry.length) {
    // Expose entry point to Node, AMD or browser globals
    // Based on https://github.com/ForbesLindesay/umd/blob/master/template.js
    var mainExports = newRequire(entry[entry.length - 1]);

    // CommonJS
    if (typeof exports === "object" && typeof module !== "undefined") {
      module.exports = mainExports;

    // RequireJS
    } else if (typeof define === "function" && define.amd) {
     define(function () {
       return mainExports;
     });

    // <script>
    } else if (globalName) {
      this[globalName] = mainExports;
    }
  }

  // Override the current require with this new one
  parcelRequire = newRequire;

  if (error) {
    // throw error from earlier, _after updating parcelRequire_
    throw error;
  }

  return newRequire;
})({"mhI4":[function(require,module,exports) {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.auth0Cfg = exports.apiUrl = void 0;
const apiUrl = exports.apiUrl = "false" === 'true' ? 'http://localhost:3007' : 'https://api.translatesubtitles.org';
//export const baseUrl = process.env.LOCAL_DEV === 'true' ? 'http://localhost:3000' : 'https://api.translatesubtitles.org';
const redirectUrl = "false" === 'true' ? 'http://localhost:1234' : 'https://translatesubtitles.org';
const auth0Cfg = exports.auth0Cfg = {
  "domain": "translatesubtitles.eu.auth0.com",
  "clientId": "Yl7KeMwXe4zeLMPz9zIHc33Nircfgxh1",
  // By default the session is only in the memory of the tab, and browsers block the third-party cookies that would bring it
  // back, so reloading the page signed the user out.
  cacheLocation: 'localstorage',
  useRefreshTokens: true,
  useRefreshTokensFallback: true,
  // when Auth0 gives no refresh token
  authorizationParams: {
    redirect_uri: redirectUrl,
    audience: 'https://translatesubtitles'
  }
};
},{}],"FOZT":[function(require,module,exports) {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.handleResError = exports.getNullableJson = exports.checkResError = void 0;
const getNullableJson = async response => {
  try {
    return await response.json();
  } catch (e) {
    return null;
  }
};
exports.getNullableJson = getNullableJson;
const checkResError = async (response, doAlert = true) => {
  if (!response.ok) {
    let err;
    try {
      err = await response.clone().json();
    } catch (e) {
      err = await response.clone().text();
    }
    handleResError(err, doAlert);
    throw new Error(err);
  }
};
exports.checkResError = checkResError;
const handleResError = (errObject, doAlert) => {
  let msg = errObject?.error?.message || errObject?.message;
  if (typeof errObject === 'string') {
    msg = errObject;
  }
  doAlert && alert(msg || 'Error');
  console.error('Res error:');
  console.error(errObject);
};
exports.handleResError = handleResError;
},{}],"hW48":[function(require,module,exports) {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.updateUI = exports.unsubscribe = exports.subscribe = exports.logout = exports.login = exports.getSub = exports.getAuth0Client = exports.fetchMyUser = exports.configureClient = exports.buyCoins = void 0;
var _cfg = require("./cfg");
var _utils = require("./utils");
let auth0Client = null;
const getAuth0Client = () => {
  return auth0Client;
};
exports.getAuth0Client = getAuth0Client;
const configureClient = async () => {
  const config = _cfg.auth0Cfg;
  try {
    console.log({
      apiUrl: _cfg.apiUrl
    });
    console.log('configureClient...', window.auth0, config);
    auth0Client = await window.auth0.createAuth0Client(config);
    console.log('configured.');
  } catch (err) {
    console.error('Error configuring Auth0 client', err);
    alert('Error');
    throw err;
  }
};
exports.configureClient = configureClient;
const fetchMyUser = async () => {
  const token = await auth0Client.getTokenSilently();
  console.log({
    token
  });
  const baseUrl = _cfg.apiUrl;
  const response = await fetch(baseUrl + "/api/user", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  await (0, _utils.checkResError)(response);
  const data = await response.json();
  return data;
};
exports.fetchMyUser = fetchMyUser;
const updateUI = async () => {
  const isAuthenticated = await auth0Client.isAuthenticated();

  /*document.getElementById("btn-logout").disabled = !isAuthenticated;
  document.getElementById("btn-login").disabled = isAuthenticated;*/

  // NEW - add logic to show/hide gated content after authentication
  if (isAuthenticated) {
    //document.getElementById("upload-unauth").classList.add("hidden");
    //document.getElementById("upload-container").classList.remove("hidden");
    document.getElementById("gated-content").classList.remove("hidden");
    // all elements with class logged-in are shown
    document.querySelectorAll(".logged-in").forEach(el => el.classList.remove("hidden"));
    document.querySelectorAll(".logged-out").forEach(el => el.classList.add("hidden"));
    // subbed/unsubbed todo
    //const token = await auth0Client.getTokenSilently();

    /*
            document.getElementById(
                "ipt-access-token"
            ).innerHTML = await auth0Client.getTokenSilently();
    
            document.getElementById("ipt-user-profile").textContent = JSON.stringify(
                await auth0Client.getUser()
            );*/
    const data = await fetchMyUser();
    //const data = {premium: false};
    const userPremium = data.premium;
    if (userPremium) {
      document.querySelectorAll(".subbed").forEach(el => el.classList.remove("hidden"));
      document.querySelectorAll(".unsubbed").forEach(el => el.classList.add("hidden"));
    } else {
      document.querySelectorAll(".subbed").forEach(el => el.classList.add("hidden"));
      document.querySelectorAll(".unsubbed").forEach(el => el.classList.remove("hidden"));
    }
  } else {
    document.querySelectorAll(".logged-in").forEach(el => el.classList.add("hidden"));
    document.querySelectorAll(".logged-out").forEach(el => el.classList.remove("hidden"));
    //document.getElementById("upload-unauth").classList.remove("hidden");
    //document.getElementById("upload-container").classList.add("hidden");
    document.getElementById("gated-content").classList.add("hidden");
  }
};

// ..
exports.updateUI = updateUI;
const login = async () => {
  await auth0Client.loginWithRedirect({
    authorizationParams: {
      redirect_uri: window.location.origin
    }
  });
};
exports.login = login;
const logout = () => {
  auth0Client.logout({
    logoutParams: {
      returnTo: window.location.origin
    }
  });
};
exports.logout = logout;
const getSub = async () => {
  const token = await auth0Client.getTokenSilently();
  console.log(token);
  const baseUrl = _cfg.apiUrl;
  const response = await fetch(baseUrl + "/api/stripe/mysub", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await (0, _utils.getNullableJson)(response);
  console.log(data);
  return data;
};
exports.getSub = getSub;
const buyCoins = async () => {
  const token = await auth0Client.getTokenSilently();
  console.log(token);
  const baseUrl = _cfg.apiUrl;
  const response = await fetch(baseUrl + "/api/stripe/checkout-coins", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  console.log(data);
  console.log('rdr');
  window.location.href = data.url;
};
exports.buyCoins = buyCoins;
const unsubscribe = async reason => {
  const token = await auth0Client.getTokenSilently();
  console.log(token);
  const baseUrl = _cfg.apiUrl;
  const response = await fetch(baseUrl + "/api/stripe/cancel-sub", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      reason
    })
  });
  await (0, _utils.checkResError)(response).catch(e => {
    alert('Something gone wrong. Please contact RepoGamesStudio@gmail.com');
    throw new Error('Something gone wrong. Please contact RepoGamesStudio@gmail.com');
  });
};
exports.unsubscribe = unsubscribe;
const subscribe = async () => {
  console.log('subscribe');
  const isAuthenticated = await auth0Client.isAuthenticated();
  if (!isAuthenticated) {
    login();
    return;
  }
  const token = await auth0Client.getTokenSilently();
  console.log(token);
  const baseUrl = _cfg.apiUrl;
  const response = await fetch(baseUrl + "/api/stripe/checkout-premium", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  console.log(data);
  console.log('rdr');
  window.location.href = data.url;
};
exports.subscribe = subscribe;
},{"./cfg":"mhI4","./utils":"FOZT"}],"LViS":[function(require,module,exports) {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.fillLanguages = void 0;
// The two-letter languages of src/gemini-stuff.ts in subtitles-translate-api.
const LANGUAGES = {
  af: 'Afrikaans',
  sq: 'Albanian',
  am: 'Amharic',
  ar: 'Arabic',
  hy: 'Armenian',
  as: 'Assamese',
  az: 'Azerbaijani',
  eu: 'Basque',
  be: 'Belarusian',
  bn: 'Bengali',
  bs: 'Bosnian',
  bg: 'Bulgarian',
  ca: 'Catalan',
  zh: 'Chinese',
  co: 'Corsican',
  hr: 'Croatian',
  cs: 'Czech',
  da: 'Danish',
  dv: 'Dhivehi',
  nl: 'Dutch',
  en: 'English',
  eo: 'Esperanto',
  et: 'Estonian',
  fi: 'Finnish',
  fr: 'French',
  fy: 'Frisian',
  gl: 'Galician',
  ka: 'Georgian',
  de: 'German',
  el: 'Greek',
  gu: 'Gujarati',
  ht: 'Haitian Creole',
  ha: 'Hausa',
  iw: 'Hebrew',
  hi: 'Hindi',
  hu: 'Hungarian',
  is: 'Icelandic',
  ig: 'Igbo',
  id: 'Indonesian',
  ga: 'Irish',
  it: 'Italian',
  ja: 'Japanese',
  jv: 'Javanese',
  kn: 'Kannada',
  kk: 'Kazakh',
  km: 'Khmer',
  ko: 'Korean',
  ku: 'Kurdish',
  ky: 'Kyrgyz',
  lo: 'Lao',
  la: 'Latin',
  lv: 'Latvian',
  lt: 'Lithuanian',
  lb: 'Luxembourgish',
  mk: 'Macedonian',
  mg: 'Malagasy',
  ms: 'Malay',
  ml: 'Malayalam',
  mt: 'Maltese',
  mi: 'Maori',
  mr: 'Marathi',
  mn: 'Mongolian',
  my: 'Myanmar (Burmese)',
  ne: 'Nepali',
  no: 'Norwegian',
  ny: 'Nyanja (Chichewa)',
  or: 'Odia (Oriya)',
  ps: 'Pashto',
  fa: 'Persian',
  pl: 'Polish',
  pt: 'Portuguese',
  pa: 'Punjabi',
  ro: 'Romanian',
  ru: 'Russian',
  sm: 'Samoan',
  gd: 'Scots Gaelic',
  sr: 'Serbian',
  st: 'Sesotho',
  sn: 'Shona',
  sd: 'Sindhi',
  si: 'Sinhala',
  sk: 'Slovak',
  sl: 'Slovenian',
  so: 'Somali',
  es: 'Spanish',
  su: 'Sundanese',
  sw: 'Swahili',
  sv: 'Swedish',
  tg: 'Tajik',
  ta: 'Tamil',
  te: 'Telugu',
  th: 'Thai',
  tr: 'Turkish',
  uk: 'Ukrainian',
  ur: 'Urdu',
  ug: 'Uyghur',
  uz: 'Uzbek',
  vi: 'Vietnamese',
  cy: 'Welsh',
  xh: 'Xhosa',
  yi: 'Yiddish',
  yo: 'Yoruba',
  zu: 'Zulu'
};

// Browsers use the newer codes of the same languages.
const BROWSER_CODES = {
  he: 'iw',
  nb: 'no',
  nn: 'no'
};

/** Fills the list and selects the language of the browser. */
const fillLanguages = select => {
  const browserCode = navigator.language.slice(0, 2).toLowerCase();
  const selected = BROWSER_CODES[browserCode] || browserCode;
  for (const [code, name] of Object.entries(LANGUAGES)) {
    select.add(new Option(name, code, false, code === selected));
  }
};
exports.fillLanguages = fillLanguages;
},{}],"El3o":[function(require,module,exports) {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.translateFile = exports.getFileUrl = void 0;
var _auth = require("./auth0");
var _cfg = require("./cfg");
var _utils = require("./utils");
const POLL_MS = 2000;
const MAX_LOST_ANSWERS = 10; // in a row, about 20 seconds without the network

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const callApi = async (path, options = {}) => {
  const token = await (0, _auth.getAuth0Client)().getTokenSilently();
  return fetch(`${_cfg.apiUrl}/api/translations${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
const readAnswer = async response => {
  await (0, _utils.checkResError)(response, false);
  return response.json();
};

/** Sends a file and waits until it is translated. Returns the id and a warning, if there is any. */
const translateFile = async (file, targetLanguage, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('targetLanguage', targetLanguage);
  formData.append('isPublic', 'true'); // shown on the public lists, the privacy policy says so
  const {
    id
  } = await readAnswer(await callApi('', {
    method: 'POST',
    body: formData
  }));
  let lost = 0;
  for (;;) {
    await wait(POLL_MS);
    let response;
    try {
      response = await callApi(`/${id}`);
    } catch (e) {
      // no network for a moment does not stop the translation
      if (++lost > MAX_LOST_ANSWERS) {
        throw new Error('No connection. The translation goes on, but this page cannot show it.');
      }
      continue;
    }
    if (response.status >= 500 && ++lost <= MAX_LOST_ANSWERS) {
      continue;
    }
    const job = await readAnswer(response);
    lost = 0;
    if (job.status === 'done') {
      return {
        id,
        warning: job.warning
      };
    }
    if (job.status === 'failed') {
      throw new Error(job.error);
    }
    onProgress(job.progress);
  }
};
exports.translateFile = translateFile;
const getFileUrl = id => `${_cfg.apiUrl}/file/${id}`;
exports.getFileUrl = getFileUrl;
},{"./auth0":"hW48","./cfg":"mhI4","./utils":"FOZT"}],"imtx":[function(require,module,exports) {
"use strict";

var _auth = require("./auth0");
var _cfg = require("./cfg");
var _utils = require("./utils");
var _languages = require("./languages");
var _translations = require("./translations");
//const host = 'http://localhost:3000';

// Keep in step with FORMATS in src/formats/index.ts of subtitles-translate-api, and with `accept` in index.html.
const SUBTITLE_EXTENSIONS = ['srt', 'vtt', 'ass', 'ssa', 'sub', 'sbv', 'txt'];
const MAX_FILE_SIZE = 1_000_000; // the limit of the API

var globals = {
  paymentUrl: undefined
};
const openSubscribeModal = async () => {
  (0, _auth.subscribe)();
  //document.getElementById('modal_subscribe').checked = true; // open modal
};
const setHandlers = async () => {
  document.getElementById('login-btn').addEventListener('click', async () => {
    (0, _auth.login)();
  });
  document.getElementById('logout-btn').addEventListener('click', async () => {
    (0, _auth.logout)();
  });
  document.getElementById('pricing-login').addEventListener('click', async () => {
    (0, _auth.login)();
  });
  document.getElementById('pricing-sub').addEventListener('click', async () => {
    openSubscribeModal();
  });
  document.getElementById('manage').addEventListener('click', async () => {
    document.getElementById('modal_manage').checked = true; // open modal
    const user = await (0, _auth.fetchMyUser)();
    const coins = user.usagesLeft;
    document.getElementById('coins').textContent = coins;
    const sub = await (0, _auth.getSub)();
    document.getElementById('coins').textContent = coins;
    if (sub) {
      document.getElementById('curr-period-end').textContent = new Date(sub.currentPeriodEnd).toISOString().split('T')[0];
      document.getElementById('next-payment-row').classList.toggle('hidden', sub.endsWithPeriod || !!sub.free);
      document.getElementById('free-until-end').classList.toggle('hidden', !sub.free);
      document.getElementById('unsub-btn').classList.toggle('hidden', sub.endsWithPeriod);
      document.getElementById('ends-with-period').classList.toggle('hidden', !sub.endsWithPeriod);
      if (sub.endsWithPeriod || sub.free) {
        return;
      }
      document.getElementById('next-payment').textContent = new Date(sub.nextPaymentDate).toISOString().split('T')[0];
      const formattedCurrency = sub.amountDue.toLocaleString('en-US', {
        style: 'currency',
        currency: sub.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      console.log(formattedCurrency);
      document.getElementById('amount').textContent = formattedCurrency;
    }
  });
  document.getElementById('unsub-btn').addEventListener('click', async () => {
    document.getElementById('modal_unsub').checked = true; // open modal
    //document.getElementById('modal_1').checked = false; // close modal
  });
  document.getElementById('subscribe-again-btn').addEventListener('click', async () => {
    openSubscribeModal();
  });
  document.getElementById('buy-coins-btn').addEventListener('click', async () => {
    (0, _auth.buyCoins)();
  });
  document.getElementById('unsub-yes').addEventListener('click', async () => {
    (0, _auth.unsubscribe)(document.getElementById('unsub-reason').value).then(() => {
      alert('done');
      window.location.reload();
    });
  });
};
function getTargetLang() {
  const targetLanguageInput = document.getElementById('target-language');
  const targetLanguage = targetLanguageInput.value; // Pobierz wartość z pola target-language
  return targetLanguage;
}
async function startTranslateFiles(fileInput, targetLanguage) {
  const files = fileInput.files;
  for (let i = 0; i < files.length; i++) {
    const loading = document.getElementById('loading-' + i);
    loading.classList.remove('hidden');
    await (0, _translations.translateFile)(files[i], targetLanguage, progress => {
      loading.innerText = `Translating... ${progress}%`;
    }).then(({
      id,
      warning
    }) => showTranslated(i, id, warning)).catch(err => {
      console.error(err);
      showError(i, `Error: ${err.message}`);
    }).finally(() => {
      loading.classList.add('hidden');
    });
  }
}
function showError(i, text) {
  const error = document.getElementById('error-' + i);
  error.classList.remove('hidden');
  error.innerText = text;
}
function showTranslated(i, id, warning) {
  const downloadButton = document.getElementById('download-btn-' + i);
  downloadButton.href = (0, _translations.getFileUrl)(id);
  downloadButton.classList.remove('hidden');
  if (warning) {
    showError(i, warning);
  }
}
async function fetchRandomSubtitles() {
  try {
    const response = await fetch(`${_cfg.apiUrl}/subtitles/random`);
    await (0, _utils.checkResError)(response, false);
    const subtitles = await response.json();
    const latestSubtitlesDiv = document.querySelector('.random-subtitles');
    if (subtitles && subtitles.length > 0) {
      const ul = document.createElement('ul');
      ul.style.color = 'white';
      ul.style.listStyleType = 'none';
      ul.style.textAlign = 'center';
      ul.style.maxWidth = '600px';
      ul.style.overflowWrap = 'anywhere';
      ul.style.margin = '0 auto';
      subtitles.forEach(sub => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `${_cfg.apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
        a.target = '_blank';
        a.style.color = 'white';
        a.style.textDecoration = 'underline';
        a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
        li.appendChild(a);
        ul.appendChild(li);
      });
      latestSubtitlesDiv.appendChild(ul);
    } else {
      latestSubtitlesDiv.innerHTML = '<p style="color:white; text-align: center;">-</p>';
    }
  } catch (error) {
    console.error('Błąd podczas pobierania najnowszych napisów:', error);
    document.querySelector('.latest-subtitles').innerHTML = '<p style="color:white; text-align: center;">Nie udało się załadować najnowszych napisów.</p>';
  }
}
async function fetchLatestSubtitles() {
  try {
    const response = await fetch(`${_cfg.apiUrl}/subtitles/latest`);
    await (0, _utils.checkResError)(response, false);
    const subtitles = await response.json();
    const latestSubtitlesDiv = document.querySelector('.latest-subtitles');
    if (subtitles && subtitles.length > 0) {
      const ul = document.createElement('ul');
      ul.style.color = 'white';
      ul.style.listStyleType = 'none';
      ul.style.textAlign = 'center';
      ul.style.maxWidth = '600px';
      ul.style.overflowWrap = 'anywhere';
      ul.style.margin = '0 auto';
      subtitles.forEach(sub => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `${_cfg.apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
        a.target = '_blank';
        a.style.color = 'white';
        a.style.textDecoration = 'underline';
        a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
        li.appendChild(a);
        ul.appendChild(li);
      });
      latestSubtitlesDiv.appendChild(ul);
    } else {
      latestSubtitlesDiv.innerHTML = '<p style="color:white; text-align: center;">-</p>';
    }
  } catch (error) {
    console.error('Błąd podczas pobierania najnowszych napisów:', error);
    document.querySelector('.latest-subtitles').innerHTML = '<p style="color:white; text-align: center;">Nie udało się załadować najnowszych napisów.</p>';
  }
}
let currentPage = 1;
let totalPages = 1;
async function fetchPaginatedSubtitles(page) {
  try {
    const limit = 10; // Number of items per page (still used for calculating 'start')
    const start = (page - 1) * limit;
    const response = await fetch(`${_cfg.apiUrl}/subtitles/by-date?start=${start}`);
    await (0, _utils.checkResError)(response, false);
    const data = await response.json();
    const subtitles = data.subs;
    totalPages = data.totalPages;
    currentPage = data.currentPage || page;
    const subtitleListDiv = document.querySelector('.paginated-subtitles .subtitle-list');
    subtitleListDiv.innerHTML = ''; // Clear previous subtitles

    if (subtitles && subtitles.length > 0) {
      const ul = document.createElement('ul');
      ul.style.listStyleType = 'none';
      ul.style.padding = '0';
      subtitles.forEach(sub => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `${_cfg.apiUrl}/subtitles/${sub.targetLanguage}/${sub.id}/${sub.filename}`;
        a.target = '_blank';
        a.style.color = 'white';
        a.style.textDecoration = 'underline';
        a.textContent = `${sub.filename} (${sub.targetLanguage.toUpperCase()})`;
        li.appendChild(a);
        ul.appendChild(li);
      });
      subtitleListDiv.appendChild(ul);
    } else {
      subtitleListDiv.innerHTML = '<p style="color:white; text-align: center;">No subtitles to display.</p>';
    }

    // Update pagination numbers
    const paginationNumbersDiv = document.getElementById('pagination-numbers');
    paginationNumbersDiv.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
      const pageLink = document.createElement('a');
      pageLink.href = '#';
      pageLink.textContent = i;
      pageLink.style.display = 'inline-block'; // so that the numbers wrap on a phone
      pageLink.style.margin = '0 5px';
      pageLink.style.color = 'white';
      pageLink.style.textDecoration = 'none';
      if (i === currentPage) {
        pageLink.style.fontWeight = 'bold';
        pageLink.style.textDecoration = 'underline';
      }
      pageLink.addEventListener('click', e => {
        e.preventDefault();
        fetchPaginatedSubtitles(i);
      });
      paginationNumbersDiv.appendChild(pageLink);
    }
    document.getElementById('prev-page').style.visibility = currentPage === 1 ? 'hidden' : 'visible';
    document.getElementById('next-page').style.visibility = currentPage === totalPages ? 'hidden' : 'visible';
  } catch (error) {
    console.error('Error fetching paginated subtitles:', error);
    document.querySelector('.paginated-subtitles .subtitle-list').innerHTML = '<p style="color:white; text-align: center;">Failed to load subtitles.</p>';
  }
}
document.addEventListener("DOMContentLoaded", async function () {
  console.log('DOMContentLoaded init...');
  document.querySelectorAll(".logged-in").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".subbed").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".logged-out").forEach(el => el.classList.remove("hidden"));
  document.querySelectorAll(".unsubbed").forEach(el => el.classList.add("hidden"));
  await setHandlers();
  await (0, _auth.configureClient)();
  await (0, _auth.updateUI)();
  fetchLatestSubtitles(); // Call function after DOM loaded
  fetchRandomSubtitles(); // Call function after DOM loaded
  fetchPaginatedSubtitles(currentPage); // Initial loading of paginated subtitles

  document.getElementById('prev-page').addEventListener('click', () => {
    if (currentPage > 1) {
      fetchPaginatedSubtitles(currentPage - 1);
    }
  });
  document.getElementById('next-page').addEventListener('click', () => {
    if (currentPage < totalPages) {
      fetchPaginatedSubtitles(currentPage + 1);
    }
  });
  const isAuthenticated = await (0, _auth.getAuth0Client)().isAuthenticated();
  if (isAuthenticated) {
    console.log('User is authenticated');
  }
  // NEW - check for the code and state parameters
  if (!isAuthenticated) {
    const query = window.location.search;
    if (query.includes('error=') && query.includes("state=")) {
      const error = decodeURIComponent(query.split('error_description=')[1].split('&')[0]);
      console.error('Error: ', error);
      alert(error);
      return;
    }
    if (query.includes("code=") && query.includes("state=")) {
      // handle  http://localhost:1234/?error=access_denied&error_description=Email%20address%20not%20verified.%20Please%20verify%20your%20email%20before%20logging%20in.&state=QnhvMnJ2N3kyaU1RLjVnY3ExSUVmdFpkSGZYdWpFalFGTjdvQ0Y2Q2FrSg%3D%3D

      // Process the login state
      await (0, _auth.getAuth0Client)().handleRedirectCallback();
      await (0, _auth.updateUI)();

      // Use replaceState to redirect the user away and remove the querystring parameters
      console.log('Redirecting to remove query params');
      window.history.replaceState({}, document.title, "/");
    }
  }
  (0, _languages.fillLanguages)(document.getElementById('target-language'));
  const fileInput = document.getElementById('file');
  const filenamePreview = document.getElementById('filename-preview');
  const uploadText = document.getElementById('upload-text');
  const dropzoneContainer = document.getElementById('dropzone');
  const step2 = document.getElementById('step2');
  const step3 = document.getElementById('step3');
  //const loading = document.getElementById('loading');

  const getTranslationButton = document.getElementById('get-translation-btn');
  getTranslationButton.addEventListener('click', async () => {
    console.log('clicked.');

    //document.getElementById('upload-container').classList.add('hidden');
    //document.getElementById('highlights').classList.add('hidden');
    //getTranslationButton.classList.remove('hidden');
    //console.log('set up click');

    // clear input and hide step2
    //fileInput.value = '';
    //filenamePreview.textContent = '';
    try {
      const targetLanguage = getTargetLang();
      if (targetLanguage) {
        step2.classList.add('hidden');
        //loading.classList.remove('hidden');
        getTranslationButton.classList.add('hidden');
        await startTranslateFiles(fileInput, targetLanguage);
        //step2.classList.add('hidden');
        //loading.classList.add('hidden');
      } else {
        alert('Please choose the language.');
      }
    } catch (error) {
      (0, _utils.handleResError)(error);
    }
  });
  const dropzone = document.querySelector('.dropzone');
  dropzone.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('drag-over');
  });
  dropzone.addEventListener('drop', e => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    let fileTooBig = false;
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        alert(`File ${file.name} is too big. Max is 1 MB.`);
        fileTooBig = true;
      }
    }
    if (fileTooBig) {
      return; // Przerywa, jeśli którykolwiek plik jest za duży
    }
    fileInput.files = files;
    handleFiles(files);
  });
  fileInput.addEventListener('change', e => {
    const files = e.target.files;
    const tooBig = [...files].find(file => file.size > MAX_FILE_SIZE);
    if (tooBig) {
      alert(`File ${tooBig.name} is too big. Max is 1 MB.`);
      fileInput.value = ''; // Wyczyszczenie wybranego pliku
      return;
    }
    handleFiles(files);
  });
  function validateFile(file) {
    const allowedExtensions = SUBTITLE_EXTENSIONS;
    const fileName = file.name;
    const fileExtension = fileName.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      alert("Invalid file type. Allowed extensions: " + allowedExtensions.join(', '));

      // Clear file input
      fileInput.value = ''; // Reset the value to clear the file input
      throw new Error('Invalid file type.');
    }
  }
  async function handleFiles(files) {
    const isAuthenticated = await (0, _auth.getAuth0Client)().isAuthenticated();
    if (isAuthenticated) {
      const user = await (0, _auth.fetchMyUser)();
      console.log({
        user
      });
      if (!user.premium) {
        if (!user.usagesLeft) {
          alert('You have no usages left. Subscribe to get more, it is free for 3 months.');
          document.getElementById('pricing').scrollIntoView({
            behavior: 'smooth'
          });
          return;
        }
        if (files.length !== 1) {
          alert('Only one file allowed in free version.');
          throw new Error('Only one file allowed in free version.');
        }
      }
    } else {
      // navigate smoothly to #pricing el
      document.getElementById('pricing').scrollIntoView({
        behavior: 'smooth'
      });
      return;
    }
    if (!files[0]) {
      alert("Please select a file.");
      throw new Error('No file selected.');
    }
    if (files.length > 20) {
      alert('Max files 20 at once.');
      throw new Error('Max files 20 at once.');
    }
    for (const f of files) {
      validateFile(f);
    }
    console.log({
      files
    });
    if (!files || files.length === 0) return;
    //const file = files[0];

    //filenamePreview.textContent = file.name;
    /*compile handlebars with files and put to filename-previews*/
    const filenamePreview = document.getElementById('filename-previews');
    filenamePreview.innerHTML = '';
    const templateSource = document.getElementById('files-template').innerHTML;
    const template = window.Handlebars.compile(templateSource);
    let tplObj = {
      files: [].slice.call(files).map((f, i) => ({
        name: f.name,
        index: i
      }))
    };
    console.log({
      tplObj
    });
    const html = template(tplObj);
    filenamePreview.innerHTML = html;
    filenamePreview.classList.remove('hidden');
    //uploadText.classList.add('hidden');
    dropzoneContainer.classList.add('hidden');
    step2.classList.remove('hidden');
  }
  console.log('DOMContentLoaded done.');
});
},{"./auth0":"hW48","./cfg":"mhI4","./utils":"FOZT","./languages":"LViS","./translations":"El3o"}]},{},["imtx"], null)