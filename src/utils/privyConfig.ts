// Store the getAccessToken function from Privy for backward compatibility
let privyGetAccessToken: (() => Promise<string | null>) | null = null

export const setPrivyAccessToken = (getAccessToken: () => Promise<string | null>) => {
  privyGetAccessToken = getAccessToken
}

export const getPrivyAccessToken = () => privyGetAccessToken