export const home = new URL(document.baseURI).pathname
export const blogHome = home + 'blog'
export const galleryHome = home + 'gallery'
export const liveHome = home + 'live2d'
export const inLive = () => location.pathname.replace(/\/$/, '') === liveHome
export const inGallery = () => location.pathname.replace(/\/$/, '') === galleryHome
export const isReading = () => inLive() || inGallery() || location.pathname === blogHome || location.pathname.startsWith(blogHome + '/')
export const postLink = slug => blogHome + '/post/' + encodeURIComponent(slug)
