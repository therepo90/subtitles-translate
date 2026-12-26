export const apiUrl = process.env.LOCAL_DEV === 'true' ? 'http://localhost:3007' : 'https://api.translatesubtitles.org';
//export const baseUrl = process.env.LOCAL_DEV === 'true' ? 'http://localhost:3000' : 'https://api.translatesubtitles.org';
const redirectUrl = process.env.LOCAL_DEV === 'true' ? 'http://localhost:1234' : 'https://translatesubtitles.org';
export const auth0Cfg = {
    "domain": "translatesubtitles.eu.auth0.com",
    "clientId": "Yl7KeMwXe4zeLMPz9zIHc33Nircfgxh1",
    // By default the session is only in the memory of the tab, and browsers block the third-party cookies that would bring it
    // back, so reloading the page signed the user out.
    cacheLocation: 'localstorage',
    useRefreshTokens: true,
    useRefreshTokensFallback: true, // when Auth0 gives no refresh token
    authorizationParams: {
        redirect_uri: redirectUrl,
        audience: 'https://translatesubtitles',
    }
}