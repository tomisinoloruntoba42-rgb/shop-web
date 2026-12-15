// Photos hosted on Cloudinary can be resized on the fly by adding a few letters to their web address.
// That makes pages load much faster than sending the full-size photo to every phone.
export function optimizeImage(url, width) {
  try {
    const u = new URL(url);
    if (u.hostname !== 'res.cloudinary.com' || !u.pathname.includes('/image/upload/')) return url;
    // Already resized? Leave it alone.
    if (/\/image\/upload\/[a-z]{1,3}_[^/]+\//.test(u.pathname)) return url;
    u.pathname = u.pathname.replace('/image/upload/', `/image/upload/w_${width},c_limit,q_auto,f_auto/`);
    return u.toString();
  } catch {
    return url;
  }
}
