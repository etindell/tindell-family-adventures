(function () {
  const COMMENT_KEY_PREFIX = 'family-photo-comments:';
  const COMMENT_NAME_KEY = 'family-photo-comments:name';
  const MAX_NAME_LENGTH = 80;
  const MAX_MESSAGE_LENGTH = 2000;

  function getStorageKey(id) {
    return `${COMMENT_KEY_PREFIX}${id}`;
  }

  function loadComments(id) {
    try {
      const saved = localStorage.getItem(getStorageKey(id));
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn('Unable to load comments', error);
      return [];
    }
  }

  function saveComments(id, comments) {
    localStorage.setItem(getStorageKey(id), JSON.stringify(comments));
  }

  function formatDate(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text) {
      element.textContent = text;
    }
    return element;
  }

  function buildCommentItem(comment, onRemove) {
    const item = createElement('li', 'comment-card');
    const meta = createElement('div', 'comment-meta');
    const author = createElement('span', 'comment-author', comment.name);
    const date = createElement('time', 'comment-date', formatDate(comment.createdAt));
    const message = createElement('p', 'comment-message', comment.message);
    const removeButton = createElement('button', 'comment-remove', 'Remove');

    date.dateTime = comment.createdAt;
    removeButton.type = 'button';
    removeButton.addEventListener('click', () => onRemove(comment.id));

    meta.append(author, date);
    item.append(meta, message, removeButton);
    return item;
  }

  function downloadComments(pageId, comments) {
    const payload = {
      pageId,
      exportedAt: new Date().toISOString(),
      comments
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const link = document.createElement('a');

    link.href = URL.createObjectURL(blob);
    link.download = `${pageId}-comments.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  }

  function mountComments(shell) {
    const pageId = shell.dataset.commentsId || window.location.pathname || 'home';
    const title = shell.dataset.commentsTitle || 'Family Notes';
    let comments = loadComments(pageId);

    shell.innerHTML = '';

    const header = createElement('div', 'comments-header');
    const titleWrap = createElement('div');
    const kicker = createElement('p', 'comments-kicker', 'Comments');
    const heading = createElement('h3', 'comments-title', title);
    const exportButton = createElement('button', 'comments-export', 'Export');

    exportButton.type = 'button';
    exportButton.addEventListener('click', () => downloadComments(pageId, comments));
    titleWrap.append(kicker, heading);
    header.append(titleWrap, exportButton);

    const form = createElement('form', 'comments-form');
    const nameLabel = createElement('label', 'comments-label', 'Name');
    const nameInput = createElement('input', 'comments-input');
    const messageLabel = createElement('label', 'comments-label', 'Comment');
    const messageInput = createElement('textarea', 'comments-textarea');
    const actions = createElement('div', 'comments-actions');
    const status = createElement('p', 'comments-status');
    const submit = createElement('button', 'comments-submit', 'Post note');
    const list = createElement('ol', 'comments-list');

    nameInput.type = 'text';
    nameInput.maxLength = MAX_NAME_LENGTH;
    nameInput.autocomplete = 'name';
    nameInput.value = localStorage.getItem(COMMENT_NAME_KEY) || '';

    messageInput.maxLength = MAX_MESSAGE_LENGTH;
    messageInput.required = true;

    submit.type = 'submit';

    nameLabel.append(nameInput);
    messageLabel.append(messageInput);
    actions.append(status, submit);
    form.append(nameLabel, messageLabel, actions);

    function renderComments() {
      list.innerHTML = '';

      if (comments.length === 0) {
        list.append(createElement('p', 'comments-empty', 'No notes yet.'));
        return;
      }

      comments
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .forEach((comment) => {
          list.append(buildCommentItem(comment, removeComment));
        });
    }

    function removeComment(commentId) {
      comments = comments.filter((comment) => comment.id !== commentId);
      saveComments(pageId, comments);
      status.textContent = 'Note removed.';
      renderComments();
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = nameInput.value.trim().slice(0, MAX_NAME_LENGTH) || 'Family';
      const message = messageInput.value.trim().slice(0, MAX_MESSAGE_LENGTH);

      if (!message) {
        status.textContent = 'Add a comment first.';
        messageInput.focus();
        return;
      }

      const comment = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name,
        message,
        createdAt: new Date().toISOString()
      };

      comments = [...comments, comment];
      saveComments(pageId, comments);
      localStorage.setItem(COMMENT_NAME_KEY, name);
      messageInput.value = '';
      status.textContent = 'Note posted.';
      renderComments();
    });

    shell.append(header, form, list);
    renderComments();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-comments]').forEach(mountComments);
  });
}());
