/**
 * MathBolt web media delivery config.
 *
 * By default (`cloudName: ''`), pages serve web-compressed assets from ./assets/web/.
 * To deliver media via Cloudinary CDN (`f_auto,q_auto` AVIF/WebP + adaptive MP4):
 * 1. Upload the 6 files in `assets/` into a `mathbolt/` folder in Cloudinary:
 *    mathbolt-logo, mathbolt-promo, 01-home-rank, 02-workout-keypad,
 *    03-tables-cheatsheets, 04-rank-ladder-badges
 * 2. Set `cloudName` below to your Cloudinary cloud name (e.g. 'demo').
 */
window.MATHBOLT_MEDIA = {
  cloudName: '',
  folder: 'mathbolt',
  url(type, publicId, transforms, ext) {
    if (!this.cloudName) return null;
    const tr = transforms ? `${transforms}/` : '';
    const suffix = ext ? `.${ext}` : '';
    return `https://res.cloudinary.com/${this.cloudName}/${type}/upload/${tr}${this.folder}/${publicId}${suffix}`;
  },
  apply() {
    if (!this.cloudName) return;
    document.querySelectorAll('[data-cl-id]').forEach((el) => {
      const id = el.getAttribute('data-cl-id');
      const w = el.getAttribute('data-cl-width');
      const type = el.getAttribute('data-cl-type') || 'image';
      const widthTr = w ? `,w_${w}` : '';

      if (type === 'video') {
        const videoUrl = this.url('video', id, `f_auto,q_auto${widthTr}`, 'mp4');
        const posterUrl = this.url('video', id, `f_auto,q_auto,so_0${widthTr}`, 'jpg');
        if (posterUrl) el.setAttribute('poster', posterUrl);
        if (videoUrl) el.setAttribute('src', videoUrl);
        return;
      }

      const imgUrl = this.url('image', id, `f_auto,q_auto${widthTr}`);
      if (imgUrl && el.tagName === 'IMG') {
        el.setAttribute('src', imgUrl);
      }
      if (el.hasAttribute('data-shot')) {
        const fullUrl = this.url('image', id, 'f_auto,q_auto,w_1080');
        if (fullUrl) el.setAttribute('data-shot', fullUrl);
      }
    });

    const icon = document.querySelector('link[rel="icon"]');
    const iconUrl = this.url('image', 'mathbolt-logo', 'f_auto,q_auto,w_128');
    if (icon && iconUrl) icon.setAttribute('href', iconUrl);
  },
};
