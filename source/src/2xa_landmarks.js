// ================= v10.100 HIGH-RES ILLUSTRATED LANDMARK ATLAS =================
const LM_META={"plane_nose":[8,8,504,372,84,62,11],"plane_tail":[520,8,456,408,76,68,11],"plane_wing":[984,8,396,240,66,40,8],"radiomast":[1388,8,288,624,48,104,8],"relay_off":[1684,8,204,228,34,38,6],"relay_on":[8,640,204,228,34,38,6],"pumpbank":[220,640,276,252,46,42,7],"sandbag":[504,640,216,156,36,26,6],"watchtower":[728,640,360,528,60,88,10],"transformer":[1096,640,288,300,48,50,8],"spool":[1392,640,180,168,30,28,5],"cart":[1580,640,228,180,38,30,6],"beacon_off":[1816,640,192,216,32,36,6],"beacon_on":[8,1176,192,216,32,36,6],"stash":[208,1176,180,144,30,24,5]};
function drawLandmark(key,sx,sy,alpha,mir,sc){
  const m=LM_META[key];if(!m||!IMG.landmarks)return null;
  sc=sc||1;const lw=m[4]*sc,lh=m[5]*sc,pad=m[6]*sc;
  const c=pre('lm_'+key+'_'+Math.round(sc*10),Math.round(lw*K),Math.round(lh*K),(g,w,h)=>{
    g.drawImage(IMG.landmarks,m[0],m[1],m[2],m[3],0,0,w,h);
  });
  const x=RP(sx-lw/2),y=RP(sy+4-lh+pad);
  if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;
  if(mir){ctx.save();ctx.translate(x+lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,lw,lh);ctx.restore();}
  else ctx.drawImage(c,x,y,lw,lh);
  ctx.globalAlpha=1;return{top:y,lw,lh};
}
