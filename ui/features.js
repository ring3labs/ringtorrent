/* Modular UI helpers: Folder Tree, Context Menu, Inspector Resizer */
(() => {
  'use strict';

  function buildTree(files) {
    const root = { name: '', path: '', isDir: true, children: new Map(), files: [], size: 0 };
    for (const f of files) {
      const parts = String(f.path || '').replace(/\\/g, '/').split('/').filter(Boolean);
      let node = root;
      let curPath = '';
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        curPath = curPath ? `${curPath}/${part}` : part;
        const isLast = i === parts.length - 1;
        if (isLast) {
          node.files.push({ ...f, name: part });
        } else {
          if (!node.children.has(part)) {
            node.children.set(part, { name: part, path: curPath, isDir: true, children: new Map(), files: [], size: 0 });
          }
          node = node.children.get(part);
        }
      }
    }
    function calcSize(node) {
      let total = 0;
      for (const ch of node.children.values()) total += calcSize(ch);
      for (const f of node.files) total += Number(f.size) || 0;
      node.size = total;
      return total;
    }
    calcSize(root);
    return root;
  }

  function collectIndices(node, out = []) {
    for (const f of node.files) out.push(f.index);
    for (const ch of node.children.values()) collectIndices(ch, out);
    return out;
  }

  function renderTreeInto(container, files, options) {
    const {
      collapsedSet,
      isChecked,
      onToggleFiles,
      fmtBytes,
      escapeHtml,
      showProgress = false,
      query = '',
    } = options;
    const q = query.trim().toLowerCase();
    const filtered = q ? files.filter((f) => f.path.toLowerCase().includes(q)) : files;
    if (!filtered.length) {
      container.innerHTML = '';
      return;
    }
    const root = buildTree(filtered);
    const rows = [];

    function walk(node, depth) {
      const dirs = Array.from(node.children.values()).sort((a, b) => a.name.localeCompare(b.name));
      for (const d of dirs) {
        const indices = collectIndices(d);
        const checkedCount = indices.filter((idx) => isChecked(idx)).length;
        const allOn = checkedCount === indices.length && indices.length > 0;
        const someOn = checkedCount > 0 && checkedCount < indices.length;
        const isCollapsed = !q && collapsedSet.has(d.path);
        const pad = depth * 16 + 6;
        rows.push(`
          <div class="tree-row tree-dir" style="padding-left:${pad}px" data-dir-path="${escapeHtml(d.path)}">
            <button type="button" class="tree-twist ${isCollapsed ? 'collapsed' : ''}" data-twist="${escapeHtml(d.path)}" aria-label="Toggle folder">
              <svg viewBox="0 0 12 12" fill="none"><path d="m3 4.2 3 3.2 3-3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <input type="checkbox" class="chk tree-dir-chk" data-dir-indices="${indices.join(',')}" ${allOn ? 'checked' : ''} data-indet="${someOn ? '1' : '0'}" />
            <svg class="tree-folder-ico" viewBox="0 0 20 20" fill="none"><path d="M3 6.2A1.7 1.7 0 0 1 4.7 4.5h3.5l1.6 1.8h5.5A1.7 1.7 0 0 1 17 8v6.3a1.7 1.7 0 0 1-1.7 1.7H4.7A1.7 1.7 0 0 1 3 14.3V6.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
            <span class="tree-name" title="${escapeHtml(d.path)}">${escapeHtml(d.name)}</span>
            <span class="tree-size">${fmtBytes(d.size)}</span>
          </div>`);
        if (!isCollapsed) walk(d, depth + 1);
      }

      const fls = [...node.files].sort((a, b) => a.name.localeCompare(b.name));
      for (const f of fls) {
        const pad = depth * 16 + 24;
        const checked = isChecked(f.index);
        const pct = Math.max(0, Math.min(100, (f.progress || 0) * 100));
        rows.push(`
          <label class="tree-row tree-file" style="padding-left:${pad}px">
            <input type="checkbox" class="chk tree-file-chk" data-tree-file-idx="${f.index}" ${checked ? 'checked' : ''} />
            <span class="tree-name" title="${escapeHtml(f.path)}">${escapeHtml(f.name)}</span>
            ${showProgress ? `<span class="tree-prog"><span class="mini-progress"><span style="width:${pct.toFixed(1)}%"></span></span>${pct.toFixed(0)}%</span>` : ''}
            <span class="tree-size">${fmtBytes(f.size)}</span>
          </label>`);
      }
    }

    walk(root, 0);
    container.innerHTML = rows.join('');

    container.querySelectorAll('input[data-indet="1"]').forEach((el) => {
      el.indeterminate = true;
    });

    container.querySelectorAll('[data-twist]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = btn.dataset.twist;
        if (collapsedSet.has(p)) collapsedSet.delete(p);
        else collapsedSet.add(p);
        renderTreeInto(container, files, options);
      });
    });

    container.querySelectorAll('.tree-dir-chk').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        e.stopPropagation();
        const indices = chk.dataset.dirIndices.split(',').map(Number);
        onToggleFiles(indices, chk.checked);
      });
    });

    container.querySelectorAll('.tree-file-chk').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        e.stopPropagation();
        onToggleFiles([Number(chk.dataset.treeFileIdx)], chk.checked);
      });
    });
  }

  function showContextMenu(menuEl, x, y, items, escapeHtml) {
    menuEl.innerHTML = items.map((item, idx) => {
      if (item.sep) return '<div class="ctx-sep"></div>';
      if (item.children) {
        return `
          <div class="ctx-item ctx-has-sub" data-ctx-idx="${idx}">
            <span class="ctx-label">${escapeHtml(item.label)}</span>
            <span class="ctx-arrow">›</span>
            <div class="ctx-submenu">
              ${item.children.map((ch, cidx) => `
                <button type="button" class="ctx-item ${ch.active ? 'active' : ''}" data-ctx-sub="${idx}:${cidx}">
                  <span class="ctx-label">${escapeHtml(ch.label)}</span>
                </button>`).join('')}
            </div>
          </div>`;
      }
      return `
        <button type="button" class="ctx-item ${item.danger ? 'danger' : ''}" data-ctx-idx="${idx}">
          <span class="ctx-label">${escapeHtml(item.label)}</span>
          ${item.hint ? `<span class="ctx-hint">${escapeHtml(item.hint)}</span>` : ''}
        </button>`;
    }).join('');

    menuEl.classList.remove('hidden');
    // Measure and clamp inside viewport
    const mw = menuEl.offsetWidth || 210;
    const mh = menuEl.offsetHeight || 260;
    const left = Math.min(x, window.innerWidth - mw - 10);
    const top = Math.min(y, window.innerHeight - mh - 10);
    menuEl.style.left = `${Math.max(8, left)}px`;
    menuEl.style.top = `${Math.max(8, top)}px`;

    const close = () => menuEl.classList.add('hidden');
    menuEl.querySelectorAll('button[data-ctx-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const it = items[Number(btn.dataset.ctxIdx)];
        close();
        if (it && it.onClick) it.onClick();
      });
    });
    menuEl.querySelectorAll('button[data-ctx-sub]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const [i, j] = btn.dataset.ctxSub.split(':').map(Number);
        const ch = items[i]?.children?.[j];
        close();
        if (ch && ch.onClick) ch.onClick();
      });
    });
  }

  function initInspectorResizer(inspectorEl, handleEl) {
    if (!inspectorEl || !handleEl) return;
    const saved = Number(localStorage.getItem('rt_inspector_h') || 0);
    if (saved >= 140 && saved <= 560) inspectorEl.style.height = `${saved}px`;

    let dragging = false;
    let startY = 0;
    let startH = 0;

    handleEl.addEventListener('mousedown', (e) => {
      dragging = true;
      startY = e.clientY;
      startH = inspectorEl.getBoundingClientRect().height;
      document.body.style.cursor = 'ns-resize';
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const maxH = Math.floor(window.innerHeight * 0.65);
      const next = Math.max(140, Math.min(maxH, startH + (startY - e.clientY)));
      inspectorEl.style.height = `${next}px`;
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      document.body.style.cursor = '';
      localStorage.setItem('rt_inspector_h', String(Math.round(inspectorEl.getBoundingClientRect().height)));
    });
  }

  window.RTFeatures = { renderTreeInto, showContextMenu, initInspectorResizer };
})();
