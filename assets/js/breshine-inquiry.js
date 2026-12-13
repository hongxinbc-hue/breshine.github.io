(function () {
  'use strict';
  const form = document.getElementById('contact-form');
  if (!form) return;
  const product = document.getElementById('quote-model');
  const intent = document.getElementById('quote-intent');
  const subject = document.getElementById('quote-subject');
  const params = new URLSearchParams(window.location.search);
  const model = (params.get('product') || '').trim();
  if (/^[A-Za-z0-9][A-Za-z0-9 .\/_-]{0,89}$/.test(model)) product.value = model;
  if (params.get('intent') === 'sample') intent.value = 'Sample';
  const title = () => {
    const item = product.value.trim();
    const category = intent.value || 'Inquiry';
    subject.value = (category + (item ? ': ' + item : ' | BRESHINE website')).slice(0, 120);
  };
  product.addEventListener('input', title);
  intent.addEventListener('change', title);
  form.addEventListener('submit', title, true);
  title();
}());
