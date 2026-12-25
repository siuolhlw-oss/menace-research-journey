(()=>{
 const scene=document.querySelector('.opening'),buttons=scene.querySelectorAll('button');
 buttons.forEach(button=>button.addEventListener('click',()=>{
  const [a,b]=button.textContent;
  scene.querySelectorAll('[data-cell]').forEach(cell=>{
   const chosen=cell.dataset.cell===a+b;
   cell.classList.toggle('X',chosen);
   cell.textContent=chosen?'X':'';
  });
  scene.querySelectorAll('[data-big]').forEach(g=>g.classList.toggle('lit',g.dataset.big===b));
  buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  document.querySelector('#move24').textContent='X 下在第 '+a+' 大格的第 '+b+' 小格，O 下一手就得去綠色的第 '+b+' 大格。'+(a===b?'已被 X 占用的格子不能再下。':'');
 }));
 const back=document.querySelector('.back24');
 const updateBack=()=>{back.hidden=window.scrollY<window.innerHeight};
 updateBack();addEventListener('scroll',updateBack,{passive:true});
 const reveal=()=>{const el=document.getElementById(location.hash.slice(1));if(el?.matches('#daily details')) el.open=true};
 addEventListener('hashchange',reveal);reveal();
})();