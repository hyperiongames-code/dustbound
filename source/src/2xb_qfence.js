// ================= v10.129 HAND-INKED QUARANTINE FENCE ATLAS =================
// [sx, sy, sw, sh, lw, lh0, footPad, vScale, isoSlope]
const QF_META={
  "fence_y":[8,8,297,282,21.5,19.8,4.2,1.95,-0.5],
  "fence_x":[313,8,298,283,21.5,19.8,4.2,1.95,0.5],
  "qcorner":[619,8,243,214,22.5,21.0,5.2,1.40,0],
  "qbreach":[8,299,331,296,23.0,20.0,4.6,1.95,-0.5],
  "qgate":[347,299,164,263,17.0,25.0,4.8,1.35,0],
  "qopen":[519,299,355,309,25.0,20.5,4.5,1.95,-0.5]
};
function drawQFence(key,sx,sy,alpha,mir,sc){
  const m=QF_META[key];if(!m||!IMG.qfence)return null;
  sc=sc||1;
  const lw=m[4]*sc,lh0=m[5]*sc,pad=m[6]*sc,vs=m[7]||1,sl=m[8]||0;
  const shear=(vs-1)*Math.abs(sl)*lw;
  const lh=vs*lh0-shear+(sl?1.2:0);
  const offY=(sl<0?-shear:0)+(sl?1.0:0);
  const c=pre('qf2_'+key+'_'+Math.round(sc*10),Math.max(1,Math.round(lw*K)),Math.max(1,Math.round(lh*K)),(g)=>{
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.setTransform(K,-(vs-1)*sl*K,0,vs*K,0,offY*K);
    g.drawImage(IMG.qfence,m[0],m[1],m[2],m[3],0,0,lw,lh0);
  });
  const x=RP(sx-lw/2),y=RP(sy+4-lh+pad);
  // soft 3px multiply ground-contact AO around post bases (skip during shadow silhouette pass)
  if(typeof SHMODE==='undefined'||!SHMODE){
    ctx.save();ctx.globalCompositeOperation='multiply';
    if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;
    ctx.fillStyle='rgba(16,12,10,0.36)';
    if(key==='qgate'){
      ctx.beginPath();ctx.ellipse(sx,sy+4.2,6.4*sc,2.5*sc,0,0,7);ctx.fill();
    }else if(key==='qcorner'){
      ctx.beginPath();ctx.ellipse(sx,sy+4.0,4.4*sc,1.9*sc,0,0,7);ctx.fill();
    }else{
      const ax=(key==='fence_x'||mir)?1:-1;
      for(const t of[-1,1]){ctx.beginPath();ctx.ellipse(sx+t*7.8*ax*sc,sy+t*3.9*sc+1.0,2.8*sc,1.3*sc,0,0,7);ctx.fill();}
    }
    ctx.restore();
  }
  if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;
  if(mir){ctx.save();ctx.translate(x+lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,lw,lh);ctx.restore();}
  else ctx.drawImage(c,x,y,lw,lh);
  ctx.globalAlpha=1;return{top:y,lw,lh};
}
