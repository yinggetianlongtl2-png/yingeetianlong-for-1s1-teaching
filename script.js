const btn=document.querySelector('.menu-toggle'), nav=document.querySelector('#nav');
function closeMenu(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','開啟選單')}
btn.addEventListener('click',()=>{const open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'關閉選單':'開啟選單')});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.getElementById('copy-line').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('26773688');document.getElementById('copy-status').textContent='已複製'}catch{document.getElementById('copy-status').textContent='請手動複製'}});
