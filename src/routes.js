export const home = new URL(document.baseURI).pathname
export const blogHome = home + 'blog'
export const galleryHome = home + 'gallery'
export const inGallery = () => location.pathname.replace(/\/$/, '') === galleryHome
export const isReading = () => inGallery() || location.pathname === blogHome || location.pathname.startsWith(blogHome + '/')
export const postLink = slug => blogHome + '/post/' + encodeURIComponent(slug)
