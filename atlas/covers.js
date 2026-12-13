// Десять годовщин. Каждая линия — один год AlfaGravity.
function anniversaryCover(number) {
  const cover = document.createElement('div');
  cover.className = 'ann-cover';
  const year = 2007 + number;
  cover.setAttribute('role', 'img');
  cover.setAttribute('aria-label', 'AlfaGravity · AG' + number + ' · ' + year);
  // Наклон, размах, отношение полуосей, глубина волны, цвет света.
  const editions = [
    [-28, 104, .47, 24, '#72c8ca'], [-54, 154, .46, 8, '#8cafe4'],
    [-11,  72, .61, 45, '#92ccb3'], [-32, 180, .32, 0, '#acace4'],
    [ 31,  98, .48, 33, '#d9a382'], [-36, 122, .55, 18, '#5fcdd3'],
    [-73, 164, .43, 11, '#96b1e9'], [ 19,  81, .58, 34, '#b0c9a2'],
    [-58, 120, .33, 27, '#da9d8a'], [-20, 180, .60, 0, '#e1ba78']
  ];
  const [tilt, arc, ratio, drift, tone] = editions[number-10];
  const ns = 'http://www.w3.org/2000/svg';
  function add(parent, tag, attrs) {
    const item = document.createElementNS(ns,tag);
    for (const [k,v] of Object.entries(attrs)) item.setAttribute(k,v);
    parent.append(item);
    return item;
  }
  const svg = add(cover,'svg',{viewBox:'0 0 720 312',fill:'none','aria-hidden':'true'});
  const defs = add(svg,'defs',{});
  function gradient(id,colors,linear=false) {
    const g = add(defs,linear?'linearGradient':'radialGradient',
      {id:id+number,...(linear?{x1:0,y1:0,x2:1,y2:1}:{})});
    colors.forEach(([offset,color,alpha])=>add(g,'stop',{offset,'stop-color':color,'stop-opacity':alpha}));
    return 'url(#'+id+number+')';
  }
  const glow = gradient('air',[[0,tone,.36],[.52,tone,.12],[1,tone,0]]);
  const gold = gradient('gold',[[0,'#fffdf5',1],[.25,'#ffcc7a',.55],[1,'#eda554',0]]);
  const thread = gradient('thread',[[0,'#ffdb94',.96],[.36,'#fff0cf',.9],[.62,tone,.48],[1,tone,1]],true);
  add(svg,'rect',{width:720,height:312,fill:'#09161f'});
  add(svg,'circle',{cx:529,cy:158,r:332,fill:glow});
  add(svg,'circle',{cx:45,cy:358,r:364,fill:glow,opacity:.44});
  const sky = add(svg,'g',{fill:'#fff2cc'});
  for(let i=1;i<124;i++) {
    const x=(i*283.5 + Math.cos(i)*71+720)%720;
    if(x<300 && i%4)continue;
    add(sky,'circle',{cx:x,cy:(i*77+Math.sin(i*17)*35+312)%312,r:i%7?.85:1.5,opacity:.2+(i%6)*.095});
  }
  const center = add(svg,'g',{transform:'translate(524 156)'});
  for(const r of [140,181,216])add(center,'circle',{r,stroke:'#ebd6a9','stroke-opacity':.23,'stroke-width':1,'stroke-dasharray':r===181?'3 7':'none'});
  const curves = add(center,'g',{transform:'rotate('+tilt+')'});
  for(let i=0;i<number;i++) {
    const t=i/(number-1)-.5;
    const angle=(arc===180 ? arc*(number-1)/number : arc)*t;
    add(curves,'ellipse',{transform:'rotate('+angle+')',cx:drift*Math.sin(t*Math.PI),cy:0,
      rx:166-Math.cos(t*2*Math.PI)*9,ry:ratio*154+9*Math.cos(2*Math.PI*t),
      stroke:thread,'stroke-width':i===0||i===number-1?2.6:1.55});
  }
  const orbit=add(center,'g',{transform:'rotate(-19)'});
  add(orbit,'ellipse',{rx:308,ry:87,stroke:'#ffe5ab','stroke-width':1.2,'stroke-opacity':.52});
  const offset=(number-10)*Math.PI*2/10;
  for(let i=0;i<10;i++){
    const a=i*Math.PI*2/10-Math.PI/2;
    add(center,'circle',{cx:140*Math.cos(a),cy:140*Math.sin(a),r:2.6,fill:'#fde4ae',opacity:.78});
  }
  const lights = [[0,0,34,5],[140*Math.sin(offset),-140*Math.cos(offset),16,5]];
  for(const [cx,cy,r,dot] of lights){
    add(center,'circle',{cx,cy,r,fill:gold});
    add(center,'circle',{cx,cy,r:dot,fill:'#fff6d6'});
  }
  add(center,'path',{d:'M-47 0L0 -1.6L47 0L0 1.6ZM0 -47L1.6 0L0 47L-1.6 0Z',fill:'#ffedc2'});
  const type = add(svg,'g',{transform:'translate(39 0)',fill:'#edd3a0','font-family':'system-ui,sans-serif'});
  add(type,'text',{y:68,'font-size':18,'font-weight':600,'letter-spacing':4.5}).textContent='ALFAGRAVITY';
  add(type,'text',{x:-4,y:188,fill:'#fff1d5','font-family':'Georgia,serif','font-size':109,'letter-spacing':-5}).textContent='AG'+number;
  add(type,'line',{x1:2,y1:240,x2:63,y2:240,stroke:'#eac584','stroke-width':1.8});
  add(type,'text',{x:82,y:249,'font-size':26,'letter-spacing':5,'font-weight':500}).textContent=year;
  return cover;
}
