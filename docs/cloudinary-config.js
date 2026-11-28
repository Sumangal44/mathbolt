/**
 * MathBolt web media delivery config (Cloudinary CDN).
 * Public `cloudName` only — never store API keys or secrets in client files.
 */
window.MATHBOLT_MEDIA = {
  cloudName: 'dmeroa8nx',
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
        if (posterUrl && el.getAttribute('poster') !== posterUrl) {
          el.setAttribute('poster', posterUrl);
        }
        if (videoUrl && el.getAttribute('src') !== videoUrl) {
          el.setAttribute('src', videoUrl);
        }
        return;
      }

      const imgUrl = this.url('image', id, `f_auto,q_auto${widthTr}`);
      if (imgUrl && el.tagName === 'IMG' && el.getAttribute('src') !== imgUrl) {
        el.setAttribute('src', imgUrl);
      }
      if (el.hasAttribute('data-shot')) {
        const fullUrl = this.url('image', id, 'f_auto,q_auto,w_1080');
        if (fullUrl && el.getAttribute('data-shot') !== fullUrl) {
          el.setAttribute('data-shot', fullUrl);
        }
      }
    });

    const icon = document.querySelector('link[rel="icon"]');
    const iconUrl = this.url('image', 'mathbolt-logo', 'f_auto,q_auto,w_128');
    if (icon && iconUrl && icon.getAttribute('href') !== iconUrl) {
      icon.setAttribute('href', iconUrl);
    }
  },
};
