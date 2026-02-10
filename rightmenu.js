/**
 * Butterfly 右键菜单功能扩展
*/

function setMask() {
    if (document.getElementsByClassName("rmMask")[0] !== undefined) {
        return document.getElementsByClassName("rmMask")[0];
    }
    const mask = document.createElement('div');
    mask.className = "rmMask";
    mask.style.width = window.innerWidth + 'px';
    mask.style.height = window.innerHeight + 'px';
    mask.style.background = '#fff';
    mask.style.opacity = '.0';
    mask.style.position = 'fixed';
    mask.style.top = '0';
    mask.style.left = '0';
    mask.style.zIndex = 998;
    document.body.appendChild(mask);
    document.getElementById("rightMenu").style.zIndex = 19198;
    return mask;
}

function insertAtCursor(myField, myValue) {
    if (document.selection) {
        myField.focus();
        sel = document.selection.createRange();
        sel.text = myValue;
        sel.select();
    } else if (myField.selectionStart || myField.selectionStart === '0') {
        var startPos = myField.selectionStart;
        var endPos = myField.selectionEnd;
        var restoreTop = myField.scrollTop;
        myField.value = myField.value.substring(0, startPos) + myValue + myField.value.substring(endPos, myField.value.length);
        if (restoreTop > 0) {
            myField.scrollTop = restoreTop;
        }
        myField.focus();
        myField.selectionStart = startPos + myValue.length;
        myField.selectionEnd = startPos + myValue.length;
    } else {
        myField.value += myValue;
        myField.focus();
    }
}

let rmf = {};

rmf.showRightMenu = function (isTrue, x = 0, y = 0) {
    let $rightMenu = $('#rightMenu');
    $rightMenu.css('top', x + 'px').css('left', y + 'px');
    if (isTrue) {
        $rightMenu.show();
    } else {
        $rightMenu.hide();
    }
}

// 昼夜切换
rmf.switchDarkMode = function () {
    const nowMode = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const targetMode = nowMode === 'light' ? 'dark' : 'light';
    
    // 优先调用 Butterfly 官方封装函数
    if (typeof btf !== 'undefined' && (btf.activateDarkMode || btf.activateLightMode)) {
        if (targetMode === 'dark') {
            (btf.activateDarkMode || activateDarkMode)();
            saveToLocal.set('theme', 'dark', 2);
            GLOBAL_CONFIG.Snackbar !== undefined && btf.snackbarShow(GLOBAL_CONFIG.Snackbar.day_to_night);
        } else {
            (btf.activateLightMode || activateLightMode)();
            saveToLocal.set('theme', 'light', 2);
            GLOBAL_CONFIG.Snackbar !== undefined && btf.snackbarShow(GLOBAL_CONFIG.Snackbar.night_to_day);
        }
    } 
    // 后备方案：模拟点击导航栏按钮
    else if (document.querySelector('#darkmode')) {
        document.querySelector('#darkmode').click();
    }

    // 适配评论区样式
    if (typeof btf !== 'undefined' && typeof btf.handleThemeChange === 'function') {
        btf.handleThemeChange(targetMode);
    }
    
    typeof utterancesTheme === 'function' && utterancesTheme();
    typeof FB === 'object' && window.loadFBComment();
    window.DISQUS && document.getElementById('disqus_thread').children.length && setTimeout(() => window.disqusReset(), 200);
    typeof switchPostChart === 'function' && switchPostChart();
};

rmf.copyWordsLink = function () {
    const decodedUrl = decodeURIComponent(window.location.href);
    navigator.clipboard.writeText(decodedUrl).then(() => {
        btf.snackbarShow('链接复制成功！快去分享吧！');
    });
};

rmf.switchReadMode = function () {
    const $body = document.body
    $body.classList.add('read-mode')
    const newEle = document.createElement('button')
    newEle.type = 'button'
    newEle.className = 'fas fa-sign-out-alt exit-readmode'
    $body.appendChild(newEle)

    function clickFn() {
        $body.classList.remove('read-mode')
        newEle.remove()
        newEle.removeEventListener('click', clickFn)
    }
    newEle.addEventListener('click', clickFn)
}

rmf.copySelect = function () {
    navigator.clipboard.writeText(document.getSelection().toString()).then(() => {
        btf.snackbarShow('已复制选中文字！');
    });
}

rmf.scrollToTop = function () {
    btf.scrollToDest(0, 500);
}

rmf.translate = function () {
    document.getElementById("translateLink").click();
}

rmf.searchinThisPage = () => {
    let mask = setMask();
    const searchInput = document.querySelector(".local-search-box--input");
    if (searchInput) {
        searchInput.value = window.getSelection().toString();
        document.querySelector(".search").click();
        var evt = document.createEvent("HTMLEvents");
        evt.initEvent("input", false, false);
        searchInput.dispatchEvent(evt);
    }
    if (document.body.contains(mask)) {
        document.body.removeChild(mask);
    }
}

function popupMenu() {
    window.oncontextmenu = function (event) {
        if (event.ctrlKey || document.body.clientWidth < 900) return true;
        
        $('.rightMenu-group.hide').hide();
        
        // 判断显示哪些菜单项
        if (document.getSelection().toString()) $('#menu-text').show();
        if (document.getElementById('post') || document.getElementById('page')) $('#menu-post').show();
        
        var el = event.target;
        var urlReg = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w.-]+)+[\w\-._~:\/?#[\]@!$&'*+,;=]+$/;
        if (urlReg.test(window.getSelection().toString()) && el.tagName !== "A") $('#menu-too').show();
        
        if (el.tagName === 'A') {
            $('#menu-to').show();
            rmf.open = () => {
                (el.href.indexOf(window.location.host) !== -1) ? pjax.loadUrl(el.href) : location.href = el.href;
            };
            rmf.openWithNewTab = () => window.open(el.href);
            rmf.copyLink = () => {
                navigator.clipboard.writeText(el.href);
                btf.snackbarShow('链接复制成功！');
            };
        }
        
        if (el.tagName === 'IMG') {
            $('#menu-img').show();
            rmf.openWithNewTab = () => window.open(el.src);
            rmf.click = () => el.click();
            rmf.copyLink = () => {
                navigator.clipboard.writeText(el.src);
                btf.snackbarShow('图片链接复制成功！');
            };
            rmf.saveAs = function () {
                const imgUrl = el.src;
                const fileName = imgUrl.split('/').pop().split('?')[0] || 'download.png';
            
                // 使用 fetch 获取图片数据，解决跨域导致的直接打开问题
                fetch(imgUrl)
                    .then(response => response.blob())
                    .then(blob => {
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = fileName; // 强制触发下载
                        a.style.display = 'none';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        window.URL.revokeObjectURL(url); // 释放内存
                        btf.snackbarShow('图片保存成功！');
                    })
                    .catch(err => {
                        // 如果 fetch 失败（通常是 CORS 跨域限制），回退到旧方法
                        console.error('下载失败，尝试新窗口打开:', err);
                        window.open(imgUrl, '_blank');
                        btf.snackbarShow('由于跨域限制，已为您在新窗口打开图片');
                    });
            };
        } else if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
            $('#menu-paste').show();
            rmf.paste = () => {
                navigator.clipboard.readText().then(text => insertAtCursor(el, text));
            };
        }

        let pageX = event.clientX + 10;
        let pageY = event.clientY;
        let rmWidth = $('#rightMenu').width();
        let rmHeight = $('#rightMenu').height();
        if (pageX + rmWidth > window.innerWidth) pageX -= rmWidth + 10;
        if (pageY + rmHeight > window.innerHeight) pageY -= (pageY + rmHeight - window.innerHeight);

        mask = setMask();
        
        // 自动关闭逻辑
        const closeMenu = () => {
            rmf.showRightMenu(false);
            if (document.body.contains(mask)) document.body.removeChild(mask);
        };

        window.onscroll = closeMenu;
        mask.onclick = closeMenu;
        $(".rightMenu-item").click(closeMenu);
        $(window).resize(closeMenu);

        rmf.showRightMenu(true, pageY, pageX);
        return false;
    };

    window.addEventListener('click', () => rmf.showRightMenu(false));
}

// 手机端长按逻辑
if (!(navigator.userAgent.match(/(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i))) {
    popupMenu();
} else {
    const box = document.documentElement;
    let timer = 0;
    box.ontouchstart = () => {
        timer = setTimeout(() => { popupMenu(); timer = 0; }, 380);
    };
    box.ontouchmove = () => { clearTimeout(timer); timer = 0; };
    box.ontouchend = () => { if (timer) clearTimeout(timer); };
}

