animate();
/* 自测钩子: 参数/落点/密度/五动作齐全 */
window.__test={params:P,firstLandingDist:Math.hypot(PAD.x-START.x,PAD.z-START.z),propCounts,
 spots:spots.length,columns:columns.length,groundAt,terrainH,state};
addEventListener('keydown',event=>{
 if(event.code==='Digit9'&&!event.repeat&&!state.finished)document.body.classList.toggle('lookout')
})
