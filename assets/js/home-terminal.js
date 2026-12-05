/* 首页终端：跑在浏览器里的迷你命令行
   支持 ls / cd / pwd / cat / open / tree / echo / whoami / date / history / clear
   只在首页（.uh-term 存在时）生效，不会访问真实文件系统
*/
(function () {
  'use strict';

  var term = document.querySelector('.uh-term');
  var body = document.querySelector('[data-term-body]');
  var form = document.querySelector('[data-term-form]');
  var input = document.querySelector('[data-term-input]');
  var pathLabel = document.querySelector('[data-term-path]');
  var titleLabel = document.querySelector('[data-term-title]');
  if (!term || !body || !form || !input) return;

  /* ---------------- 虚拟文件系统 ---------------- */
  function dir(name, children, href) {
    return { name: name, type: 'dir', children: children || [], href: href || null };
  }
  function file(name, href) {
    return { name: name, type: 'file', href: href || null };
  }

  var HOME = dir('~', [
    dir('posts', [
      file('关于程序员未来的预测.md', 'txt14/'),
      file('OpenGL与图形渲染.md', 'txt13/'),
      file('回顾近两年来的历程.md', 'txt12/'),
      file('智能体消息缓冲机制.md', 'txt11/'),
      file('抢单接口压测过程.md', 'txt1/'),
      file('以目标为导向.md', 'txt2/'),
      file('前端部署记录.md', 'txt3/'),
      file('压缩 Java 内存.md', 'txt4/'),
      file('传播 App 经验.md', 'txt5/'),
      file('粗浅理解深度学习.md', 'txt6/')
    ]),
    dir('market', [
      dir('tools', [], 'market/tools/'),
      dir('codedash', [], 'market/codedash/'),
      dir('recalltry', [], 'market/recalltry/'),
      dir('whiteboard', [], 'market/whiteboard/')
    ]),
    dir('algo', [
      file('自制 Skill 进行代码转化的情况.md', 'txt10/'),
      file('像写 Java 一样写 C++.md', 'txt7/'),
      file('像写 Java 一样写 Python.md', 'txt8/'),
      file('像写 Python 一样写 Go.md', 'txt9/'),
      file('算法浓缩.md', 'algo/concise/'),
      file('路径扩展集.md', 'algo/path-extension/')
    ]),
    file('about.md', 'deploy-guide/')
  ]);

  /* 起始目录：家目录，和真实 shell 一样 */
  var cwdStack = [];
  var history = [];
  var historyIndex = 0;

  /* ---------------- 基础工具 ---------------- */
  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function scrollDown() {
    body.scrollTop = body.scrollHeight;
  }

  function out(html, extraClass) {
    var line = document.createElement('div');
    line.className = 'uh-tl' + (extraClass ? ' ' + extraClass : '');
    line.innerHTML = html;
    body.appendChild(line);
    scrollDown();
    return line;
  }

  function errLine(cmd, message) {
    out('<span class="o-err">' + esc(cmd) + ':</span> <span class="o-dim">' + esc(message) + '</span>');
  }

  function promptHTML(path) {
    return '<span class="tp-user">ueui</span>' +
      '<span class="tp-at">@</span>' +
      '<span class="tp-host">site</span>' +
      '<span class="tp-colon">:</span>' +
      '<span class="tp-path">' + esc(path) + '</span>' +
      '<span class="tp-sym">❯</span>';
  }

  function cwdPath() {
    return '~' + (cwdStack.length ? '/' + cwdStack.join('/') : '');
  }

  function findChild(node, name) {
    if (!node || node.type !== 'dir') return null;
    for (var i = 0; i < node.children.length; i++) {
      if (node.children[i].name === name) return node.children[i];
    }
    return null;
  }

  function nodeByStack(stack) {
    var node = HOME;
    for (var i = 0; i < stack.length; i++) {
      node = findChild(node, stack[i]);
      if (!node) return null;
    }
    return node;
  }

  function cwdNode() {
    return nodeByStack(cwdStack) || HOME;
  }

  function resolve(target) {
    var stack = cwdStack.slice();
    var text = String(target == null ? '' : target).trim();

    if (!text || text === '~' || text === '~/') return { stack: [], node: HOME };

    if (text.charAt(0) === '/') {
      stack = [];
      text = text.slice(1);
    } else if (text.charAt(0) === '~') {
      stack = [];
      text = text.slice(1);
      if (text.charAt(0) === '/') text = text.slice(1);
    }

    var parts = text.split('/').filter(function (part) {
      return part !== '' && part !== '.';
    });

    for (var i = 0; i < parts.length; i++) {
      if (parts[i] === '..') {
        stack.pop();
        continue;
      }
      var parent = nodeByStack(stack);
      var child = findChild(parent, parts[i]);
      if (!child) return null;
      stack.push(child.name);
    }

    var node = nodeByStack(stack);
    return node ? { stack: stack, node: node } : null;
  }

  function updatePrompt() {
    var path = cwdPath();
    if (pathLabel) pathLabel.textContent = path;
    if (titleLabel) titleLabel.textContent = 'ueui — ' + path;
  }

  function entryHTML(node, parentStack) {
    var full = '/' + parentStack.concat(node.name).join('/');
    var label = esc(node.name) + (node.type === 'dir' ? '/' : '');
    if (node.type === 'dir') {
      return '<a class="o-dir" href="#" tabindex="-1" data-cd="' + esc(full) + '">' + label + '</a>';
    }
    return '<a class="o-file" href="#" tabindex="-1" data-open="' + esc(full) + '">' + label + '</a>';
  }

  /* ---------------- 命令实现 ---------------- */
  function cmdHelp() {
    var rows = [
      ['ls [目录]', '列出文件，加 -l 看详情'],
      ['cd [目录]', '切换目录（cd .. 上一级，cd ~ 回主页）'],
      ['pwd', '显示当前目录'],
      ['cat <文件>', '查看文件说明'],
      ['open <文件>', '在浏览器中打开（o 也行）'],
      ['tree [目录]', '树形显示目录结构'],
      ['echo <文本>', '原样输出一段文本'],
      ['whoami', '当前用户'],
      ['date', '当前时间'],
      ['history', '历史命令，↑ ↓ 翻历史，Tab 补全'],
      ['clear', '清屏（Ctrl+L）']
    ];
    out('<span class="o-dim">可用命令：</span>');
    rows.forEach(function (row) {
      out('  <span class="o-cmd">' + esc(row[0]) + '</span><span class="o-dim">    ' + esc(row[1]) + '</span>');
    });
    out('<span class="o-dim">带 </span><span class="tp-path">蓝</span><span class="o-dim"> 的是目录，</span><span class="o-file">紫</span><span class="o-dim"> 的是文章，点一下就进去。</span>');
  }

  function cmdLs(rest) {
    var tokens = String(rest || '').split(/\s+/).filter(Boolean);
    var long = false;
    var words = [];

    tokens.forEach(function (token) {
      if (/^-[al]+$/.test(token)) {
        if (token.indexOf('l') !== -1) long = true;
        return;
      }
      if (token.charAt(0) === '-' && token.length > 1) return;
      words.push(token);
    });

    var target = words.join(' ');
    var res = target ? resolve(target) : { stack: cwdStack.slice(), node: cwdNode() };
    if (!res) return errLine('ls', '找不到：' + target);

    if (res.node.type === 'file') {
      out(entryHTML(res.node, res.stack.slice(0, -1)));
      return;
    }

    var kids = res.node.children.slice().sort(function (a, b) {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name, 'zh');
    });

    if (!kids.length) {
      out('<span class="o-dim">（空目录）</span>');
      return;
    }

    if (long) {
      kids.forEach(function (kid) {
        var meta = kid.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--';
        out('<span class="o-dim">' + meta + '  ueui  staff     -   11月 20 09:41  </span>' + entryHTML(kid, res.stack));
      });
      return;
    }

    out(kids.map(function (kid) {
      return entryHTML(kid, res.stack);
    }).join('\n'), 'uh-ls');
  }

  function cmdCd(rest) {
    var target = String(rest || '').trim();
    if (!target || target === '~') {
      cwdStack = [];
      updatePrompt();
      return;
    }

    var res = resolve(target);
    if (!res) return errLine('cd', '没有这个目录：' + target);
    if (res.node.type !== 'dir') return errLine('cd', '不是目录：' + target);

    cwdStack = res.stack;
    updatePrompt();
  }

  function cmdPwd() {
    out('<span class="o-dim">' + esc(cwdPath()) + '</span>');
  }

  function cmdCat(rest) {
    var target = String(rest || '').trim();
    if (!target) return errLine('cat', '缺少文件名');

    var res = resolve(target);
    if (!res) return errLine('cat', '找不到文件：' + target);
    if (res.node.type === 'dir') return errLine('cat', '是一个目录：' + target);

    out('<span class="o-dim">#</span> ' + esc(res.node.name.replace(/\.md$/, '')));
    out('<span class="o-dim">这是一篇 Markdown 文章，输入 </span>' +
      '<span class="o-cmd">open ' + esc('/' + res.stack.join('/')) + '</span>' +
      '<span class="o-dim"> 打开它</span>');
  }

  function cmdOpen(rest) {
    var target = String(rest || '').trim();
    if (!target) return errLine('open', '缺少目标');

    var res = resolve(target);
    if (!res) return errLine('open', '找不到：' + target);

    if (!res.node.href) {
      if (res.node.type === 'dir') {
        out('<span class="o-dim">这是一个目录，用 </span>' +
          '<span class="o-cmd">cd ' + esc(res.node.name) + '</span>' +
          '<span class="o-dim"> 进入</span>');
        return;
      }
      out('<span class="o-dim">这个文件没有对应页面</span>');
      return;
    }

    out('<span class="o-ok">→</span> <span class="o-dim">正在打开 </span>' + esc(res.node.name));
    window.location.href = res.node.href;
  }

  function cmdTree(rest) {
    var target = String(rest || '').trim();
    var res = target ? resolve(target) : { stack: cwdStack.slice(), node: cwdNode() };
    if (!res) return errLine('tree', '找不到：' + target);

    out(entryHTML(res.node, res.stack.slice(0, -1)));

    (function walk(node, stack, prefix) {
      if (node.type !== 'dir') return;
      node.children.forEach(function (kid, index) {
        var last = index === node.children.length - 1;
        out('<span class="o-dim">' + prefix + (last ? '└─ ' : '├─ ') + '</span>' + entryHTML(kid, stack));
        if (kid.type === 'dir') {
          walk(kid, stack.concat(kid.name), prefix + (last ? '   ' : '│  '));
        }
      });
    })(res.node, res.stack, '');
  }

  function cmdEcho(rest) {
    out(esc(rest || ''));
  }

  function cmdWhoami() {
    out('<span class="o-ok">ueui</span>');
  }

  function cmdDate() {
    var now = new Date();
    var text = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
    out('<span class="o-dim">' + text + '</span>');
  }

  function cmdHistory() {
    if (!history.length) {
      out('<span class="o-dim">还没有历史命令</span>');
      return;
    }
    history.forEach(function (item, index) {
      out('<span class="o-dim">' + String(index + 1).padStart(3, ' ') + '  </span>' + esc(item));
    });
  }

  function clearScreen() {
    body.innerHTML = '';
  }

  function cmdExit() {
    out('<span class="o-dim">这个终端是关不掉的，换个命令试试？</span>');
  }

  var commands = {
    help: cmdHelp,
    ls: cmdLs,
    dir: cmdLs,
    ll: function () { cmdLs('-l'); },
    la: function () { cmdLs('-a'); },
    cd: cmdCd,
    pwd: cmdPwd,
    cat: cmdCat,
    open: cmdOpen,
    o: cmdOpen,
    tree: cmdTree,
    echo: cmdEcho,
    whoami: cmdWhoami,
    date: cmdDate,
    history: cmdHistory,
    clear: clearScreen,
    cls: clearScreen,
    exit: cmdExit
  };

  /* ---------------- 执行 ---------------- */
  function echoCommand(raw) {
    out(promptHTML(cwdPath()) + ' <span class="o-cmd">' + esc(raw) + '</span>');
  }

  function execute(raw) {
    var text = String(raw || '').replace(/^\s+/, '').replace(/\s+$/, '');
    echoCommand(text);
    if (!text) return;

    history.push(text);
    historyIndex = history.length;

    var space = text.indexOf(' ');
    var name = space === -1 ? text : text.slice(0, space);
    var rest = space === -1 ? '' : text.slice(space + 1).trim();

    var fn = commands[name];
    if (typeof fn === 'function') {
      fn(rest);
    } else {
      out('<span class="o-err">command not found</span> <span class="o-cmd">' + esc(name) + '</span>' +
        '<span class="o-dim"> — 输入 help 查看可用命令</span>');
    }
  }

  /* ---------------- 补全 / 按键 ---------------- */
  function moveCaretEnd() {
    var end = input.value.length;
    if (typeof input.setSelectionRange === 'function') {
      try { input.setSelectionRange(end, end); } catch (e) { /* 忽略 */ }
    }
  }

  function complete() {
    var value = input.value;
    var space = value.lastIndexOf(' ');
    var head = space === -1 ? '' : value.slice(0, space + 1);
    var fragment = space === -1 ? value : value.slice(space + 1);

    /* 第一个词补全命令名 */
    if (space === -1) {
      var names = Object.keys(commands).filter(function (name) {
        return name.indexOf(fragment) === 0;
      });
      if (!names.length) return;
      if (names.length === 1) {
        input.value = names[0] + ' ';
      } else {
        out('<span class="o-dim">' + names.map(esc).join('   ') + '</span>');
      }
      moveCaretEnd();
      return;
    }

    var slash = fragment.lastIndexOf('/');
    var prefix = slash === -1 ? '' : fragment.slice(0, slash + 1);
    var stem = slash === -1 ? fragment : fragment.slice(slash + 1);

    var res = prefix ? resolve(prefix) : { stack: cwdStack.slice(), node: cwdNode() };
    if (!res || res.node.type !== 'dir') return;

    var paths = res.node.children.map(function (child) {
      return child.name;
    }).filter(function (name) {
      return name.indexOf(stem) === 0;
    });

    if (!paths.length) return;

    if (paths.length === 1) {
      var child = findChild(res.node, paths[0]);
      input.value = head + prefix + paths[0] + (child && child.type === 'dir' ? '/' : ' ');
    } else {
      out('<span class="o-dim">' + paths.map(esc).join('   ') + '</span>');
    }

    moveCaretEnd();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var raw = input.value;
    input.value = '';
    execute(raw);
    input.focus({ preventScroll: true });
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      var raw = input.value;
      input.value = '';
      execute(raw);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!history.length) return;
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] || '';
      moveCaretEnd();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!history.length) return;
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || '';
      moveCaretEnd();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      complete();
      return;
    }

    if (event.ctrlKey && (event.key === 'l' || event.key === 'L')) {
      event.preventDefault();
      clearScreen();
      return;
    }

    if (event.ctrlKey && (event.key === 'c' || event.key === 'C')) {
      event.preventDefault();
      echoCommand(input.value + '^C');
      input.value = '';
    }
  });

  /* 点击输出的目录 / 文件直接执行对应命令 */
  body.addEventListener('click', function (event) {
    var target = event.target.closest('[data-cd], [data-open]');
    if (!target) return;
    event.preventDefault();

    if (target.hasAttribute('data-cd')) {
      execute('cd ' + target.getAttribute('data-cd'));
    } else {
      execute('open ' + target.getAttribute('data-open'));
    }
    input.value = '';
  });

  /* 点击提示符那一行时聚焦输入框（不干扰选中输出文字） */
  var promptRow = document.querySelector('.uh-term-row');
  if (promptRow) {
    promptRow.addEventListener('click', function (event) {
      if (event.target === input) return;
      input.focus({ preventScroll: true });
    });
  }

  /* ---------------- 初始化 ---------------- */
  input.placeholder = '输入命令，回车执行';
  updatePrompt();
  out('<span class="o-dim">欢迎来到 ueui 的终端，输入 </span><span class="o-cmd">help</span>' +
    '<span class="o-dim"> 看命令，</span><span class="o-cmd">cd posts</span>' +
    '<span class="o-dim"> 进文章目录。</span>');
  cmdLs('');
})();
