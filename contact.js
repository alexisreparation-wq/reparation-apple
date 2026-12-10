const maxPhotoCount = 6;
const maxPhotoBytes = 10_000_000;
const photoTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

function photoError(files) {
  if (files.length > maxPhotoCount) return 'Vous pouvez joindre jusqu’à 6 photos.';
  if (files.some((file) => file.size === 0)) return 'Une des photos est vide. Sélectionnez-la de nouveau.';
  if (files.some((file) => file.type ? !photoTypes.includes(file.type) : !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name))) {
    return 'Choisissez des photos JPG, PNG, WebP ou HEIC.';
  }
  if (files.reduce((bytes, file) => bytes + file.size, 0) > maxPhotoBytes) {
    return 'Les photos doivent peser au total 10 Mo ou moins.';
  }
  return '';
}

document.querySelectorAll('[data-repair-form]').forEach((form) => {
  const params = new URLSearchParams(window.location.search);
  const requestedDevice = params.get('appareil');
  const requestedModel = params.get('modele');
  if (form.elements.appareil && form.elements.modele &&
      ['iPhone', 'iPad', 'MacBook'].includes(requestedDevice) && requestedModel) {
    form.elements.appareil.value = requestedDevice;
    form.elements.modele.value = requestedModel.slice(0, 150);
  }

  const photos = form.elements.photos;
  const validatePhotos = () => {
    photos.setCustomValidity(photoError(Array.from(photos.files)));
    return photos.reportValidity();
  };
  photos.addEventListener('change', validatePhotos);
  form.addEventListener('submit', (event) => {
    if (!validatePhotos()) event.preventDefault();
  });

  form.addEventListener('formdata', ({ formData }) => {
    const firstName = formData.get('prenom').trim();
    const lastName = formData.get('nom').trim();
    const subject = formData.get('_subject') || 'Réparation';
    formData.set('_subject', (subject + ' — ' + firstName + ' ' + lastName).replace(/[\r\n]+/g, ' ').trim());
    // FormSubmit expects a separate field name for each attachment.
    const attachments = formData.getAll('photos').filter((file) => file.size > 0);
    formData.delete('photos');
    attachments.forEach((file, index) => formData.append('photo-' + (index + 1), file));
  });

  const emailLink = form.querySelector('[data-montage-mail]');
  if (emailLink) {
    const recipient = emailLink.href.split('?')[0];
    emailLink.addEventListener('click', () => {
      const fields = Array.from(form.elements).filter((field) =>
        field.type !== 'file' && field.labels?.length && field.value.trim()
      );
      const lines = fields.map((field) => {
        const label = field.labels[0].textContent.trim().replace(/\s*\*$/, '');
        return label + ' : ' + field.value.trim();
      });
      const subject = form.elements.namedItem('_subject').value;
      const body = ['Bonjour,', '', 'Je souhaite un devis pour le montage de mon PC.', '', ...lines].join('\r\n');
      emailLink.href = recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  form.querySelector('button[type="submit"]').disabled = false;
});
