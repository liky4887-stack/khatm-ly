/* tiny helpers: pointer tilt for .tilt elements */
(function(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||!matchMedia("(hover:hover)").matches)return;
  document.addEventListener("pointermove",function(e){
    var t=e.target.closest&&e.target.closest(".tilt");if(!t)return;
    var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    t.style.transform="perspective(900px) rotateY("+(x*8)+"deg) rotateX("+(-y*8)+"deg)";
  });
  document.addEventListener("pointerout",function(e){var t=e.target.closest&&e.target.closest(".tilt");if(t)t.style.transform="";});
})();
/* pointer spotlight on glass cards */
(function(){document.addEventListener("pointermove",function(e){var g=e.target.closest&&e.target.closest(".glass");if(!g)return;var r=g.getBoundingClientRect();g.style.setProperty("--mx",(e.clientX-r.left)+"px");g.style.setProperty("--my",(e.clientY-r.top)+"px");});})();
