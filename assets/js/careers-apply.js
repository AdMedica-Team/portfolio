/* Careers page application form (#applyModal). Fills in the position from
   the job row whose "Apply Now" was clicked, shows the chosen CV (click or
   drag & drop), and checks the form before it goes out: name + valid email,
   and a CV and/or a message; the CV can be any file of 10 MB or less (the
   FormSubmit limit), except programs/scripts (mail providers refuse those).
   The form is posted normally - FormSubmit only takes attachments that way -
   into a hidden frame, so the visitor stays on the page. */
(function () {
  const modal = document.getElementById('applyModal');
  if (!modal) return;
  const form = modal.querySelector('.apply-form');
  const positionInput = form.querySelector('input[name="position"]');
  const positionLabel = modal.querySelector('[data-apply-position]');
  const fileInput = form.querySelector('input[type="file"]');
  const fileLabel = form.querySelector('[data-apply-file]');
  const drop = form.querySelector('.apply-drop');
  const MAX = 10 * 1024 * 1024;
  const BLOCKED = /\.(exe|msi|bat|cmd|com|scr|pif|cpl|vbs|vbe|js|jse|wsf|wsh|ps1|psm1|sh|jar|app|dmg|pkg|apk|reg|hta|lnk|php|phtml|dll)$/i;
  const EMPTY_FILE_TEXT = fileLabel.textContent;

  const showError = function (text) {
    form.querySelector('.sent-message').classList.remove('d-block');
    form.querySelector('.loading').classList.remove('d-block');
    const box = form.querySelector('.error-message');
    box.textContent = text;
    box.classList.add('d-block');
  };
  const clearStatus = function () {
    ['.error-message', '.sent-message', '.loading'].forEach(function (sel) {
      form.querySelector(sel).classList.remove('d-block');
    });
  };
  const setFileText = function () {
    const f = fileInput.files && fileInput.files[0];
    fileLabel.textContent = f ? f.name : EMPTY_FILE_TEXT;
    drop.classList.toggle('has-file', !!f);
  };

  // which job was clicked
  document.querySelectorAll('[data-apply]').forEach(function (link) {
    link.addEventListener('click', function () {
      let position = link.getAttribute('data-position');
      if (position === null) {
        const row = link.closest('tr');
        position = row && row.cells[0] ? row.cells[0].textContent.trim() : '';
      }
      positionInput.value = position;
      positionLabel.textContent = position ? position : 'General application';
      clearStatus();
    });
  });

  // chosen CV: click or drag & drop onto the box
  fileInput.addEventListener('change', setFileText);
  ['dragenter', 'dragover'].forEach(function (t) {
    drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
  });
  ['dragleave', 'drop'].forEach(function (t) {
    drop.addEventListener(t, function () { drop.classList.remove('is-over'); });
  });
  drop.addEventListener('drop', function (e) {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      setFileText();
    }
  });

  const status = function (which) {
    ['.loading', '.error-message', '.sent-message'].forEach(function (sel) {
      form.querySelector(sel).classList.toggle('d-block', sel === which);
    });
  };
  const button = form.querySelector('button[type="submit"]');
  const frame = modal.querySelector('iframe[name="applyFrame"]');
  const subject = form.querySelector('input[name="_subject"]');
  let sending = false, timer = null;

  const finish = function (ok) {
    sending = false;
    clearTimeout(timer);
    button.disabled = false;
    if (ok) {
      status('.sent-message');
      form.reset();
    } else {
      showError('We couldn\'t confirm that your application was sent. Please check your connection and try again, or email your CV to info@admedica.net.');
    }
  };
  // the frame finishes loading FormSubmit's reply once the post has gone through
  frame.addEventListener('load', function () { if (sending) finish(true); });

  form.addEventListener('submit', function (e) {
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const file = fileInput.files && fileInput.files[0];
    let problem = '';
    if (!name || !email) problem = 'Please enter your name and email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = 'The email address you entered is not valid.';
    else if (!file && !message) problem = 'Please attach your CV or write us a message.';
    else if (file && BLOCKED.test(file.name)) problem = 'This file type can\'t be sent by email. Please upload your CV as a document, image or PDF.';
    else if (file && file.size > MAX) problem = 'Your CV is too large - please upload a file of 10 MB or less.';
    if (problem || sending) { e.preventDefault(); if (problem) showError(problem); return; }

    // let it post (into the hidden frame)
    subject.value = 'Job application: ' + (positionInput.value || 'General application') + ' - ' + name;
    sending = true;
    status('.loading');
    button.disabled = true;
    timer = setTimeout(function () { if (sending) finish(false); }, 45000);
  });

  // once sent the form is reset: reset the file box too
  form.addEventListener('reset', function () { setTimeout(setFileText, 0); });
  modal.addEventListener('hidden.bs.modal', clearStatus);
})();
