// Pratinjau transisi PowerPoint dengan WebGL2. Slide lama = tekstur a, slide baru = tekstur b.
// Ruang: x -s..s (s = lebar/tinggi), y -1..1 ke atas, z ke arah penonton. t = kemajuan 0..1, d = arah gerak layar.
const BERSAMA = `
#define PI 3.14159265
float jp(float x){return clamp(x,0.,1.);} float hl(float x){x=jp(x);return x*x*(3.-2.*x);} float hls(float x){x=jp(x);return x*x*x*(x*(x*6.-15.)+10.);} float cp(float x){x=jp(x);return 1.-pow(1.-x,3.);} float lb(float x){x=jp(x);return x*x;}
float acak(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} mat2 pt(float a){float c=cos(a),n=sin(a);return mat2(c,n,-n,c);}
float ds(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(acak(i),acak(i+vec2(1,0)),f.x),mix(acak(i+vec2(0,1)),acak(i+vec2(1,1)),f.x),f.y);}
`;
const FRAG_AWAL = `#version 300 es
precision highp float; uniform sampler2D xa,xb; uniform float t,s,o; uniform vec2 d;`;
// 1) Transisi datar: satu layar penuh, c = warna akhir. A(v), B(v) hitam di luar slide; u = koordinat 0..1 (y ke bawah).
const datar = (isi) => ({ jenis: 'datar', isi });
const DATAR_F = (isi) => `${FRAG_AWAL} in vec2 u; out vec4 k; ${BERSAMA}
bool dalam(vec2 v){return v.x>=0.&&v.y>=0.&&v.x<=1.&&v.y<=1.;} vec4 A(vec2 v){return dalam(v)?texture(xa,v):vec4(0,0,0,1);} vec4 B(vec2 v){return dalam(v)?texture(xb,v):vec4(0,0,0,1);} vec4 Aj(vec2 v){return texture(xa,clamp(v,.001,.999));} vec4 Bj(vec2 v){return texture(xb,clamp(v,.001,.999));}
float luar(vec2 v){return max(max(-v.x,v.x-1.),max(-v.y,v.y-1.));}
void main(){ vec4 c; ${isi} k=vec4(c.rgb,1.); }`;
const DATAR_V = `#version 300 es
in vec2 q; out vec2 u; void main(){u=q; gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}`;
// 2) Transisi ruang: jala dengan perubahan bentuk. v mengubah p; q = uv, c = pusat sel, r = angka acak sel, bk = uv sisi belakang.
const ruang = (lapis, o = {}) => ({ jenis: 'ruang', lapis, ...o });
const L = (x, jala, v = '', o = {}) => ({ x, jala, v, ...o });
const RUANG_V = (v) => `#version 300 es
precision highp float; in vec2 aq,ac; in vec4 r; uniform float t,s,o; uniform vec2 d; out vec2 uv,bv; out vec3 dn; out float kb,cy; ${BERSAMA}
vec3 ry(vec3 p,float a){float c=cos(a),n=sin(a);return vec3(p.x*c+p.z*n,p.y,p.z*c-p.x*n);} vec3 rx(vec3 p,float a){float c=cos(a),n=sin(a);return vec3(p.x,p.y*c-p.z*n,p.y*n+p.z*c);} vec3 rz(vec3 p,float a){p.xy=pt(a)*p.xy;return p;}
vec3 putarSumbu(vec3 p,vec3 a,vec3 n,float g){p-=a;float c=cos(g),k=sin(g);return p*c+cross(n,p)*k+n*dot(n,p)*(1.-c)+a;}
vec3 gulung(vec3 p,vec2 n,float h,float R){float e=dot(p.xy,n)-h;if(e<=0.)return p;float a=e/R;float m=a<PI?R*sin(a):-(e-PI*R);p.xy+=n*(m-e);p.z+=a<PI?R*(1.-cos(a)):2.*R;return p;}
vec2 W(vec2 q){return vec2((q.x*2.-1.)*s,1.-q.y*2.);}
void main(){ vec2 q=aq,c=ac; vec3 p=vec3(W(q),0.),cc=vec3(W(c),0.); vec2 bk=vec2(1.-q.x,q.y); float al=1.,l=1.; { ${v} }
 uv=q;bv=bk;dn=p;kb=al;cy=l; float jz=3.2-p.z; gl_Position=vec4(p.x/s*3.2,p.y*3.2,jz*1.0033-.2003,jz); }`;
const RUANG_F = (x, f, blk, datarCahaya) => `${FRAG_AWAL} in vec2 uv,bv; in vec3 dn; in float kb,cy; out vec4 k; ${BERSAMA}
void main(){ if(kb<=.002)discard; vec2 v=uv; if(v.x<0.||v.y<0.||v.x>1.||v.y>1.)discard; vec4 c=texture(${x},v); vec3 n=normalize(cross(dFdx(dn),dFdy(dn)));
 ${blk ? `if(!gl_FrontFacing){ ${blk === 'kertas' ? `c=vec4(mix(vec3(.95,.945,.94),texture(xa,v).rgb,.1),1.);` : `if(bv.x<0.||bv.x>1.||bv.y<0.||bv.y>1.)discard; c=texture(${blk},bv);`} }` : ''}
 float g=${datarCahaya ? '1.' : 'mix(.42,1.,pow(abs(n.z),.8))'}; float al=kb; ${f || ''} k=vec4(c.rgb*g*cy,c.a)*al; }`;

const DIAM_B = L('b', [1, 1], 'p.z-=.004;'), S = (n) => `float e=${n};`;
export const TRANSISI = {
  fade: datar('c=o>.5?(t<.5?A(u)*(1.-hl(t*2.)):B(u)*hl(t*2.-1.)):mix(A(u),B(u),hl(t));'),
  cut: datar('c=o>.5?(t<.5?vec4(0,0,0,1):B(u)):(t<.15?A(u):B(u));'),
  push: datar('float e=hls(t); vec2 v=u-d*e; c=dalam(v)?A(v):B(v+d);'),
  wipe: datar('float m=dot(u-.5,d)+.5,e=hl(t)*1.24; c=mix(A(u),B(u),hl((e-m)/.24));'),
  split: datar('vec2 z=abs(u-.5)*2.; float m=d.x>.5?z.x:z.y; if(o>.5)m=1.-m; float e=hl(t)*1.06; c=mix(A(u),B(u),jp((e-m)/.06));'),
  reveal: datar('float e=hl(t); vec2 a=(u-.5)*mix(1.,.9,e)+.5; vec4 x=Aj(a-d*.05*e),y=Bj((u-.5)*mix(.9,1.,e)+.5+d*.05*(1.-e)); float m=hl((t-.18)/.64); c=o>.5?(t<.5?x*(1.-hl(t*2.)):y*hl(t*2.-1.)):mix(x,y,m);'),
  random_bars: datar('float m=d.x>.5?u.x:u.y,n=d.x>.5?150.:90.,i=floor(m*n),z=acak(vec2(i,3.)); c=z<t*1.02?B(u):A(u);'),
  shape: datar('vec2 z=abs(u-.5)*2.; float m=o<.5?length(z*vec2(s,1.))/length(vec2(s,1.)):o<1.5?(z.x+z.y)*.5:min(z.x,z.y),e=hl(t)*1.04; c=mix(A(u),B(u),jp((e-m)/.02));'),
  box: datar('vec2 z=abs(u-.5)*2.; float m=max(z.x,z.y); if(o>.5)m=1.-m; float e=hl(t)*1.04; c=mix(A(u),B(u),jp((e-m)/.02));'),
  uncover: datar('float e=hls(t); vec2 v=u-d*e; float j=luar(v); c=j<=0.?A(v):B(u)*(1.-.4*exp(-j*22.)*(1.-e));'),
  cover: datar('float e=hls(t); vec2 v=u+d*(1.-e); float j=luar(v); c=j<=0.?B(v):A(u)*(1.-.4*exp(-j*22.)*(1.-e*.3));'),
  flash: datar('vec4 w=vec4(1); c=t<.16?mix(A(u),w,hl(t/.16)):mix(w,B(u),hl((t-.16)/.84));'),
  dissolve: datar('vec2 n=vec2(floor(s*34.),34.),i=floor(u*n); c=acak(i)<t*1.02?B(u):A(u);'),
  comb: datar('float n=o>.5?14.:10.,m=o>.5?u.x:u.y,g=mod(floor(m*n),2.)<.5?1.:-1.,e=hls(t); vec2 a=o>.5?vec2(0,g):vec2(g,0),v=u-a*e; c=dalam(v)?A(v):B(v+a);'),
  clock: datar('vec2 z=(u-.5)*vec2(s,-1.); float a=atan(z.x,z.y)/(2.*PI); a=o<1.5?fract(a):abs(a)*2.; if(o>.5&&o<1.5)a=1.-a; float e=t*1.03; c=mix(A(u),B(u),jp((e-a)/.03));'),
  ripple: datar('vec2 g=vec2(.5)+d*.5,z=(u-g)*vec2(s,1.); float r=length(z),mx=o>.5?2.1:1.05,w=t*(mx+.75)-r,am=sin(w*34.)*exp(-max(w,0.)*4.5)*step(0.,w)*.035*(1.-t*.6); vec2 v=u+(z/max(r,.001))*am/vec2(s,1.); c=mix(Aj(v),Bj(v),hl(w/.42)); c.rgb+=am*5.*(1.-t);'),

  fall_over: ruang([DIAM_B, L('a', [1, 1], `${S('lb(t)')} vec3 g=vec3(d.x*s,-1.,0.); p.z+=.02+sin(jp(t*1.3)*PI)*.12; p-=g; p=rz(p,-d.x*e*PI*.56); p+=g; p.y-=lb((t-.6)/.4)*1.4; p.x+=d.x*lb((t-.5)/.5)*1.2;`)]),
  drape: ruang([DIAM_B, L('a', [90, 40], `float k=d.x<0.?q.x:1.-q.x, e=hl(t*1.75-k*.75), g=1.-q.y; p.x+=d.x*e*(2.*s+.8); float w=sin(e*PI)+hl(t*4.)*(1.-e)*.35; p.z+=.03+w*(.13*sin(k*21.+t*9.+g*2.)+.07*sin(k*44.-t*6.)); p.y+=w*(.1*sin(k*9.+t*5.)-.12*g*k)-e*.12*(1.-g);`)]),
  curtains: ruang([L('b', [1, 1], 'p.z-=.02; l=mix(.35,1.,hl(t*1.6));', { rata: 1 }), L('a', [120, 30], `float g=c.x<.5?-1.:1.,k=abs(q.x-.5)*2.,f=hl(t*5.),e=hls((t-.12)/.88-(1.-q.y)*.0-(q.y)*.06*(1.-t)); p.x=g*s*mix(k,1.08+k*.34,e); p.z+=.05+f*(.075+.05*e)*sin(k*34.+g)+f*.04*sin(k*71.+q.y*2.); p.y+=f*.015*sin(k*34.); l=mix(1.,.94,f);`)]),
  wind: ruang([DIAM_B, L('a', [90, 40], `float k=d.x<0.?q.x:1.-q.x,w=hl(t*2.6)*(.25+k),e=lb((t-.36-(1.-k)*.0-k*.1)/.54); p.z+=.04+w*(.15*sin(k*8.-t*24.+q.y*2.)+.05*sin(k*19.-t*37.)); p.y+=w*.07*sin(k*6.-t*19.)+e*.35*sin(k*3.+t*6.); p.x+=d.x*(e*(2.*s+1.2)-w*.05*(1.-k));`)]),
  prestige: ruang([DIAM_B, L('a', [70, 44], `vec2 z=(q-.5)*2.; float m=length(z*vec2(1.,.8)),e=hl(t/.5),f=lb((t-.48)/.52); p.xy*=mix(1.,.5,e*jp(m)); p.y-=e*m*m*.55; p.z+=.04+e*(.5-m*.35+.09*sin(atan(z.y,z.x)*9.)*m)*(1.-f*.3); p.y+=f*3.6; p.x+=f*.5*sin(t*9.); p.xy*=1.-f*.45; `)]),
  fracture: ruang([DIAM_B, L('a', ['retak', 15, 9], `vec2 z=(c-vec2(.5,.45))*vec2(s,1.); float e=max(0.,t*1.35-length(z)*.22),f=e*e; vec3 g=p-cc; g=ry(rx(g,(r.x-.5)*9.*f),(r.y-.5)*9.*f); p=cc+g*(1.-.1*jp(e)); p.xy+=z*vec2(1.,-1.)*f*1.1; p.z+=.01+f*(.4+r.z*1.5); p.y-=f*e*(1.4+r.w*1.8); al=1.-hl((t-.82)/.18);`)]),
  crush: ruang([DIAM_B, L('a', [64, 40], `float e=hl(t/.56),f=lb((t-.6)/.4); vec2 z=q-.5; float n1=ds(q*9.)-.5,n2=ds(q*21.+7.)-.5,n3=ds(q*15.+3.)-.5; vec3 b=normalize(vec3(z.x*3.4+n1,-z.y*3.4+n2,.35+n3*1.2-length(z)*1.4))*(.3+n2*.16); float k=sin(jp(t/.56)*PI); p=mix(p,b,e)+vec3(n1,n2,n1+n3)*vec3(.22,.22,.5)*k; p.z+=.12; p.xy=pt(-d.x*f*5.)*p.xy; p.x+=d.x*f*2.3; p.y+=sin(jp((t-.6)/.4)*PI*.62)*.55-f*2.; l=1.02;`)]),
  peel_off: ruang([DIAM_B, L('a', [90, 60], `${S('hl(t)')} vec2 n=normalize(vec2(-d.x*1.,-.82)); float m=dot(vec2(s,1.),abs(n)); p=gulung(p,n,mix(m+.02,-m-1.1,e),.17); p.z+=.004;`, { blk: 'kertas' })]),
  page_curl: ruang([DIAM_B, L('a', [96, 40], `${S('hl(t)')} vec2 n=normalize(vec2(-d.x*1.,-.34*(1.-e))); float m=dot(vec2(s,1.),abs(n)); p=gulung(p,n,mix(m+.02,-m-1.4,e),mix(.2,.34,e)); p.z+=.004;`, { blk: 'kertas' })]),
  page_curl_dua: ruang([L('a', [2, 1], 'if((c.x-.5)*d.x<0.)al=0.; p.z-=.004;'), L('b', [2, 1], 'if((c.x-.5)*d.x>0.)al=0.; p.z-=.004;'), L('a', [80, 24], `if((c.x-.5)*d.x>0.)al=0.; ${S('hls(t)')} float m=abs(p.x),b=sin(e*PI)*.9*(m/s)*(1.-.5*m/s); p=vec3(-d.x*m,p.y,0.); p=ry(p,d.x*(-1.)*(PI*e-b)*-1.); p.z=abs(p.z)+.004;`, { blk: 'xb' })]),
  airplane: ruang([DIAM_B, L('a', [96, 60], `float g=d.x,a1=hl(t/.24)*PI*.985,a2=hl((t-.2)/.2),f=lb((t-.46)/.54); vec2 w=vec2(p.x*g,p.y); vec3 k=vec3(w,0.); float y=abs(w.y),n=w.y<0.?-1.:1.; if((w.x-s)+y>0.)k=putarSumbu(k,vec3(s,0,0),normalize(vec3(-1.,n,0.)),-n*a1); if(y*2.1+(w.x-s)*.0>1.9)k.z+=.002; k=rx(k,-n*a2*1.12); if(abs(w.y)>.3)k=putarSumbu(k,rx(vec3(0.,n*.3,0.),-n*a2*1.12),vec3(1,0,0),n*a2*1.0); k.z+=.02+a2*.1; k*=mix(1.,.46,hl((t-.3)/.3)); k=rx(k,a2*.55); k=rz(k,sin(jp((t-.4)/.6)*PI*1.2)*.55); k.xy+=vec2(f*4.6-a2*.35*(1.-f),sin(jp((t-.46)/.54)*PI)*.42+f*.5); p=vec3(k.x*g,k.yz);`, { blk: 'kertas' })]),
  origami: ruang([DIAM_B, L('a', [96, 60], `float g=d.x,a1=hl(t/.26)*PI*.985,a2=hl((t-.22)/.22),f=lb((t-.46)/.54); vec2 w=vec2(p.x*g,p.y); vec3 k=vec3(w,0.); float m=abs(w.x)/s+abs(w.y); vec2 n=vec2(w.x<0.?-1.:1.,w.y<0.?-1.:1.); if(m>1.){vec3 ax=normalize(vec3(-n.x*s,n.y,0.)); k=putarSumbu(k,vec3(n.x*s,0,0),ax,-n.x*n.y*a1);} float kp=a2*(.75+.5*sin(t*30.)*hl((t-.36)/.1)); k=ry(rz(k,0.),0.); k=putarSumbu(k,vec3(0),vec3(0,1,0),0.); if(k.y>0.)k=rx(k,-kp); else k=rx(k,kp); k.z+=.03+a2*.1; k*=mix(1.,.42,hl((t-.3)/.3)); k=rx(k,-a2*.5); k=rz(k,a2*.25); k.xy+=vec2(f*4.4-a2*.3*(1.-f),sin(jp((t-.42)/.58)*PI*.7)*.75+a2*.06*sin(t*30.)); p=vec3(k.x*g,k.yz);`, { blk: 'kertas' })]),
  checkerboard: ruang([L('a', [10, 6], `float m=(o>.5?c.y:c.x)*.55+mod(floor(c.x*10.)+floor(c.y*6.),2.)*.12,e=hl((t*1.7-m)/1.); vec3 g=p-cc; g=o>.5?rx(g,-PI*e):ry(g,PI*e); p=cc+g; p.z+=sin(e*PI)*.12; bk=o>.5?vec2(q.x,2.*c.y-q.y):vec2(2.*c.x-q.x,q.y);`, { blk: 'xb' })]),
  blinds_v: ruang([L('a', [10, 1], `float e=hl((t*1.35-c.x*.35)); vec3 g=p-cc; g=ry(g,PI*e); p=cc+g; p.z-=sin(e*PI)*.15; bk=vec2(2.*c.x-q.x,q.y);`, { blk: 'xb' })]),
  blinds_h: ruang([L('a', [1, 8], `float e=hl((t*1.35-c.y*.35)); vec3 g=p-cc; g=rx(g,-PI*e); p=cc+g; p.z-=sin(e*PI)*.15; bk=vec2(q.x,2.*c.y-q.y);`, { blk: 'xb' })]),
  honeycomb: ruang([L('b', ['heksa', 13], `float e=1.-hls((t*1.75-.5-r.x*.22)/1.02),k=length(cc.xy); vec3 g=p-cc; p=cc*(1.+e*.8)+rz(ry(rx(g,e*(r.y-.5)*8.),e*(r.z-.5)*8.),e*2.); p.z-=e*(2.2+r.w*2.6); p=rz(p,e*1.5); al=1.-hl(e*1.5-.62);`), L('a', ['heksa', 13], `float e=lb((t*1.75-r.x*.22)/1.1),k=length(cc.xy); vec3 g=p-cc; p=cc*(1.+e*.55)+rz(ry(rx(g,e*(r.y-.5)*8.),e*(r.z-.5)*8.),e*2.); p.z+=e*(1.4+r.w*1.7); p=rz(p,-e*1.3); al=1.-hl(e*1.6-.62);`)], { campur: 1 }),
  glitter: ruang([L('a', ['wajik', 40], `float m=dot(c-.5,vec2(d.x,d.y))+.5,e=hl((t*1.75-m*.62-r.x*.13)/.62); vec3 g=p-cc; float a=PI*e; vec3 ax=normalize(vec3(r.y-.5,1.,0.)); g=ry(g,a); p=cc+g*(1.-.25*sin(a)); p.z+=sin(a)*(.1+.35*r.z); p.xy+=sin(a)*(r.zw-.5)*.12; bk=vec2(2.*c.x-q.x,q.y); l=1.+sin(a)*r.w*1.3;`, { blk: 'xb' })]),
  glitter_heksa: ruang([L('a', ['heksa', 30], `float m=dot(c-.5,vec2(d.x,d.y))+.5,e=hl((t*1.75-m*.62-r.x*.13)/.62); vec3 g=p-cc; float a=PI*e; g=ry(g,a); p=cc+g*(1.-.25*sin(a)); p.z+=sin(a)*(.1+.35*r.z); p.xy+=sin(a)*(r.zw-.5)*.12; bk=vec2(2.*c.x-q.x,q.y); l=1.+sin(a)*r.w*1.3;`, { blk: 'xb' })]),
  vortex: ruang([L('b', [44, 25], `vec2 g0=d*vec2(s,-1.)*.0; float m=.5-dot(c-.5,d)*.6,e=1.-hl((t*1.8-.5-m*.5)/.8); vec3 g=p-cc; vec2 k=cc.xy-g0; k=pt(e*(3.4+r.x))*k*(1.-e*.96); p=vec3(g0+k,0.)+ry(g,e*r.y*6.)*(1.-e*.7); p.z-=e*(1.2+r.z); al=1.-hl(e*1.6-.6);`), L('a', [44, 25], `vec2 g0=vec2(0.); float m=dot(c-.5,d)*.6+.5,e=hl((t*1.8-m*.5)/.8); vec3 g=p-cc; vec2 k=cc.xy-g0; k=pt(-e*(3.4+r.x))*k*(1.-e*.96); p=vec3(g0+k,0.)+ry(g,e*r.y*6.)*(1.-e*.7); p.z-=e*(1.2+r.z)*.6; al=1.-hl(e*1.6-.6);`)], { campur: 1 }),
  shred: ruang([L('b', [15, 1], `float e=1.-cp((t*1.5-.5-r.x*.12)/.88); if(t<.32)al=0.; vec3 g=p-cc; p=cc*(1.+e*.3)+ry(rx(g,e*(r.y-.5)*1.6*o),e*(r.z-.3)*3.*o); p.z-=e*(2.5+r.w*3.5)*o; al*=1.-hl(e*1.2-.2);`), L('a', [15, 1], `float e=lb((t*1.5-r.x*.14)/.92); vec3 g=p-cc; p=cc*(1.+e*.4)+ry(rx(g,e*(r.y-.5)*1.4),e*(r.z-.5)*2.6); p.z+=e*(1.7+r.w*1.6)*o; al=1.-hl(e*1.35-.35);`)], { campur: 1 }),
  shred_kotak: ruang([L('b', [11, 7], `float e=1.-cp((t*1.5-.5-r.x*.12)/.88); if(t<.32)al=0.; vec3 g=p-cc; p=cc*(1.+e*.6)+ry(rx(g,e*(r.y-.5)*5.),e*(r.z-.5)*5.); p.z-=e*(2.5+r.w*3.5)*o; al*=1.-hl(e*1.2-.2);`), L('a', [11, 7], `float e=lb((t*1.5-r.x*.14)/.92); vec3 g=p-cc; p=cc*(1.+e*.8)+ry(rx(g,e*(r.y-.5)*5.),e*(r.z-.5)*5.); p.z+=e*(1.5+r.w*1.7)*o; al=1.-hl(e*1.35-.35);`)], { campur: 1 }),
  switch: ruang([L('b', [24, 1], `${S('hls(t)')} float k=sin(e*PI); p=ry(p,d.x*k*.62); p.x-=d.x*k*s*.92; p.z-=(1.-e)*2.2+k*.35; l=mix(.45,1.,e);`), L('a', [24, 1], `${S('hls(t)')} float k=sin(e*PI); p=ry(p,-d.x*k*.62); p.x+=d.x*k*s*.92; p.z-=e*2.2+k*.35; l=mix(1.,.45,e);`)], { gelap: 1 }),
  flip: ruang([L('a', [30, 1], `${S('hls(t)')} p=ry(p,-d.x*-1.*PI*e*-1.); p.z-=sin(e*PI)*1.15;`, { blk: 'xb' })], { gelap: 1 }),
  gallery: ruang([L('a', [1, 1], `${S('hls(t)')} float k=sin(e*PI); vec3 g=ry(p,d.x*e*.5*k); p=g; p.x+=d.x*e*(2.*s*1.14); p.z-=k*.95; p.y=-2.-p.y-.02; l=.26*k*jp(1.-q.y*-.2);`), L('b', [1, 1], `${S('hls(t)')} float k=sin(e*PI); p=ry(p,-d.x*(1.-e)*.5*k); p.x-=d.x*(1.-e)*(2.*s*1.14); p.z-=k*.95; p.y=-2.-p.y-.02; l=.26*k;`), L('a', [1, 1], `${S('hls(t)')} float k=sin(e*PI); p=ry(p,d.x*e*.5*k); p.x+=d.x*e*(2.*s*1.14); p.z-=k*.95;`), L('b', [1, 1], `${S('hls(t)')} float k=sin(e*PI); p=ry(p,-d.x*(1.-e)*.5*k); p.x-=d.x*(1.-e)*(2.*s*1.14); p.z-=k*.95;`)], { gelap: 1 }),
  cube: ruang([L('a', [1, 1], `${S('hls(t)')} if(abs(d.x)>.5){p.z+=s;p=ry(p,d.x*e*PI*.5);p.z-=s;}else{p.z+=1.;p=rx(p,d.y*e*PI*.5);p.z-=1.;} p.z-=sin(e*PI)*.85;`), L('b', [1, 1], `${S('hls(t)-1.')} if(abs(d.x)>.5){p.z+=s;p=ry(p,d.x*e*PI*.5);p.z-=s;}else{p.z+=1.;p=rx(p,d.y*e*PI*.5);p.z-=1.;} p.z-=sin(-e*PI)*.85;`)], { gelap: 1 }),
  doors_v: ruang([L('b', [1, 1], `${S('cp(t*1.1-.1)')} p.z-=(1.-e)*3.4; l=mix(.15,1.,e);`, { rata: 1 }), L('a', [2, 1], `${S('hl(t*1.05)')} float g=c.x<.5?-1.:1.; p.x-=g*s; p=ry(p,g*e*1.85); p.x+=g*s; p.z+=.01+e*.25; al=1.-hl((t-.8)/.2);`)], { gelap: 1 }),
  doors_h: ruang([L('b', [1, 1], `${S('cp(t*1.1-.1)')} p.z-=(1.-e)*3.4; l=mix(.15,1.,e);`, { rata: 1 }), L('a', [1, 2], `${S('hl(t*1.05)')} float g=c.y<.5?1.:-1.; p.y-=g; p=rx(p,-g*e*1.85); p.y+=g; p.z+=.01+e*.25; al=1.-hl((t-.8)/.2);`)], { gelap: 1 }),
  zoom: ruang([L('b', [1, 1], `${S('cp(t*1.15-.15)')} p.z=o>.5?(1.-e)*1.9:-(1.-e)*5.; al=hl((t-.12)/.5);`, { rata: 1 }), L('a', [1, 1], `${S('lb(t*1.25)')} p.z=o>.5?-e*5.:e*2.2; al=1.-hl(t*1.9-.25);`, { rata: 1 })], { campur: 1 }),

  // "Isi dinamis": latar memudar, hanya isi slide yang bergerak
  pan: ruang([L('a', [1, 1], `${S('hls(t)')} p.xy+=d*vec2(1.,-1.)*vec2(2.*s,2.)*e;`, { rata: 1 }), L('b', [1, 1], `${S('hls(t)-1.')} p.xy+=d*vec2(1.,-1.)*vec2(2.*s,2.)*e;`, { rata: 1 })], { isi: 1 }),
  ferris_wheel: ruang([L('a', [1, 1], `float a=hls(t)*1.25; p.x+=d.x*sin(a)*3.6; p.y+=-3.6+cos(a)*3.6; p=rz(p-vec3(0),-d.x*0.); al=1.-hl(t*1.7-.7);`, { rata: 1 }), L('b', [1, 1], `float a=(1.-hls(t))*1.25; p.x-=d.x*sin(a)*3.6; p.y+=-3.6+cos(a)*3.6; al=hl(t*1.7);`, { rata: 1 })], { isi: 1 }),
  conveyor: ruang([L('a', [1, 1], `float k=hl(t*4.)*(1.-hl(t*4.-3.)),e=hls((t-.14)/.72); p.x+=d.x*e*2.*s; p.z-=k*.75;`, { rata: 1 }), L('b', [1, 1], `float k=hl(t*4.)*(1.-hl(t*4.-3.)),e=hls((t-.14)/.72); p.x-=d.x*(1.-e)*2.*s; p.z-=k*.75;`, { rata: 1 })], { isi: 1 }),
  rotate: ruang([L('a', [1, 1], `float a=lb(t*2.)*PI*.5; p=abs(d.x)>.5?ry(p,d.x*a):rx(p,d.y*a); p.z-=.4*jp(t*2.); if(t>.5)al=0.;`, { rata: 1 }), L('b', [1, 1], `float a=-(1.-cp(t*2.-1.))*PI*.5; p=abs(d.x)>.5?ry(p,d.x*a):rx(p,d.y*a); p.z-=.4*(1.-jp(t*2.-1.)); if(t<=.5)al=0.;`, { rata: 1 })], { isi: 1 }),
  window_h: ruang([L('b', [1, 1], `${S('cp(t*1.4-.4)')} p.z-=(1.-e)*2.6; al=hl(t*1.6-.5);`, { rata: 1 }), L('a', [2, 1], `${S('hl(t*1.2)')} float g=c.x<.5?-1.:1.; p.x-=g*s; p=ry(p,-g*e*1.7); p.x+=g*s; al=1.-hl(t*2.-.7);`, { rata: 1 })], { isi: 1 }),
  window_v: ruang([L('b', [1, 1], `${S('cp(t*1.4-.4)')} p.z-=(1.-e)*2.6; al=hl(t*1.6-.5);`, { rata: 1 }), L('a', [1, 2], `${S('hl(t*1.2)')} float g=c.y<.5?1.:-1.; p.y-=g; p=rx(p,g*e*1.7); p.y+=g; al=1.-hl(t*2.-.7);`, { rata: 1 })], { isi: 1 }),
  orbit: ruang([L('b', [1, 1], `float a=(hls(t)-1.)*2.1; p.z+=2.6; p=abs(d.x)>.5?ry(p,d.x*a):rx(p,d.y*a); p.z-=2.6; al=hl(t*2.-.7);`, { rata: 1 }), L('a', [1, 1], `float a=hls(t)*2.1; p.z+=2.6; p=abs(d.x)>.5?ry(p,d.x*a):rx(p,d.y*a); p.z-=2.6; al=1.-hl(t*2.-.35);`, { rata: 1 })], { isi: 1 }),
  fly_through: ruang([L('b', [1, 1], `float x=jp(t*1.2-.2),e=o>1.5?1.-pow(1.-x,3.)*cos(x*9.):cp(x),g=mod(o,2.)>.5?-1.:1.; p.z=g>0.?-(1.-e)*4.5:(1.-e)*1.9; al=hl(t*2.2-.45);`, { rata: 1 }), L('a', [1, 1], `${S('lb(t*1.4)')} float g=mod(o,2.)>.5?-1.:1.; p.z=g>0.?e*2.3:-e*4.5; al=1.-hl(t*2.2-.2);`, { rata: 1 })], { isi: 1 }),
};
const ARAH = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], up_left: [-1, -1], up_right: [1, -1], down_left: [-1, 1], down_right: [1, 1] };
// Dari nama + pilihan PowerPoint ke resep, arah, dan angka pilihan.
function resep(k, p) {
  p ||= {};
  let n = k, d = ARAH[p.direction] || [-1, 0], o = 0;
  if (k === 'fade') o = p.style === 'through_black' ? 1 : 0; else if (k === 'cut' || k === 'reveal') { o = String(p.through_black) === 'true' ? 1 : 0; if (k === 'reveal' && !ARAH[p.direction]) d = [1, 0]; } else if (k === 'split') { d = p.orientation === 'vertical' ? [1, 0] : [0, 1]; o = p.direction === 'in' ? 1 : 0; } else if (k === 'random_bars') d = p.orientation === 'horizontal' ? [0, 1] : [1, 0]; else if (k === 'shape') o = { circle: 0, diamond: 1, plus: 2 }[p.shape] || 0; else if (k === 'box') o = p.direction === 'in' ? 1 : 0; else if (k === 'comb') o = p.orientation === 'vertical' ? 1 : 0; else if (k === 'clock') o = { clockwise: 0, counterclockwise: 1, wedge: 2 }[p.style] || 0; else if (k === 'ripple') { d = ARAH[p.origin] || [0, 0]; o = ARAH[p.origin] ? 1 : 0; } else if (k === 'checkerboard') o = p.direction === 'down' ? 1 : 0; else if (k === 'blinds') n = p.orientation === 'horizontal' ? 'blinds_h' : 'blinds_v'; else if (k === 'doors') n = p.orientation === 'horizontal' ? 'doors_h' : 'doors_v'; else if (k === 'window') n = p.orientation === 'vertical' ? 'window_v' : 'window_h'; else if (k === 'glitter') { if (p.shape === 'hexagon') n = 'glitter_heksa'; } else if (k === 'shred') { n = p.pattern === 'rectangle' ? 'shred_kotak' : 'shred'; o = p.direction === 'in' ? -.55 : 1; } else if (k === 'zoom') o = p.direction === 'out' ? 1 : 0; else if (k === 'fly_through') o = (p.direction === 'out' ? 1 : 0) + (String(p.bounce) === 'true' ? 2 : 0); else if (k === 'page_curl' && p.pages === 'double') n = 'page_curl_dua';
  if (k === 'random' || !TRANSISI[n]) n = 'fade'; return { r: TRANSISI[n], n, d, o };
}
export const adaTransisi = (k) => resep(k).n !== 'fade' || k === 'fade'; export const hanyaIsi = (k, p) => !!resep(k, p).r.isi;

const ac = (n) => { const x = Math.sin(n * 91.3 + 47.7) * 24634.6345; return x - Math.floor(x); };
function jala(j) {
  const V = [], T = []; let n = 0; const sel = (P, c, i, seg) => { const r = [ac(i), ac(i + .31), ac(i + .57), ac(i + .83)], b = V.length / 8; for (const q of P) V.push(q[0], q[1], c[0], c[1], ...r); for (const t of seg) T.push(b + t[0], b + t[1], b + t[2]); };
  if (j[0] === 'retak') { const [, a, b] = j, P = []; for (let y = 0; y <= b; y++) for (let x = 0; x <= a; x++) { const i = y * 77 + x; P.push([(x + (x && x < a ? (ac(i) - .5) * .85 : 0)) / a, (y + (y && y < b ? (ac(i + .5) - .5) * .85 : 0)) / b]); } for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const i = y * (a + 1) + x, A = P[i], B = P[i + 1], C = P[i + a + 1], D = P[i + a + 2]; for (const S of ac(n) > .5 ? [[A, C, D], [A, D, B]] : [[A, C, B], [B, C, D]]) sel(S, [(S[0][0] + S[1][0] + S[2][0]) / 3, (S[0][1] + S[1][1] + S[2][1]) / 3], ++n, [[0, 1, 2]]); } }
  else if (j[0] === 'heksa' || j[0] === 'wajik') { const a = j[1], asp = j[2] || 16 / 9, w = 1 / a, hx = j[0] === 'heksa', R = hx ? w / Math.sqrt(3) * asp : w * .5 * asp, dy = hx ? R * 1.5 : R, m = Math.ceil(1 / dy) + 1; for (let y = 0; y <= m; y++) for (let x = 0; x <= a; x++) { const cx = (x + (y % 2 ? .5 : 0)) * w, cy = y * dy, P = []; const s = hx ? 6 : 4; for (let i = 0; i < s; i++) { const u = i * 2 * Math.PI / s; P.push([cx + Math.sin(u) * (hx ? R / asp : w * .5), cy - Math.cos(u) * R]); } sel(P, [cx, cy], ++n, hx ? [[0, 5, 1], [1, 5, 2], [2, 5, 4], [2, 4, 3]] : [[0, 3, 1], [1, 3, 2]]); } }
  else { const [a, b] = j; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const A = x / a, B = (x + 1) / a, C = y / b, D = (y + 1) / b; sel([[A, C], [B, C], [A, D], [B, D]], [(A + B) / 2, (C + D) / 2], ++n, [[0, 2, 1], [1, 2, 3]]); } }
  return { v: new Float32Array(V), i: new Uint32Array(T) };
}
export class MesinTransisi {
  constructor(kanvas) {
    this.c = kanvas; const g = this.g = kanvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!g) throw new Error('WebGL2 tidak ada'); this.prog = new Map(); this.jala = new Map(); this.tek = {}; g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
    kanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.hilang = true; });
  }
  tekstur(n, k) { const g = this.g; const t = this.tek[n] ||= g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.generateMipmap(g.TEXTURE_2D); const e = g.getExtension('EXT_texture_filter_anisotropic'); if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  program(v, f) {
    const k = v + '\u0000' + f; let p = this.prog.get(k); if (p) return p; const g = this.g; p = g.createProgram(); for (const [j, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(j); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x) + '\n' + s); g.attachShader(p, x); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); p.u = {}; for (const n of ['t', 's', 'o', 'd', 'xa', 'xb']) p.u[n] = g.getUniformLocation(p, n); this.prog.set(k, p); return p;
  }
  bentuk(j) {
    const k = j.join() + (typeof j[0] === 'string' ? this.asp.toFixed(3) : ''); let b = this.jala.get(k); if (b) return b; const g = this.g, m = jala(j[0] === 'heksa' || j[0] === 'wajik' ? [j[0], this.asp < 1 ? Math.max(6, Math.round(j[1] * .56)) : j[1], this.asp] : j); b = { a: g.createVertexArray(), n: m.i.length }; g.bindVertexArray(b.a); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, m.v, g.STATIC_DRAW); for (const [i, n, o] of [[0, 2, 0], [1, 2, 8], [2, 4, 16]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 32, o); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.i, g.STATIC_DRAW); g.bindVertexArray(null); this.jala.set(k, b); return b;
  }
  // X: { a, b (slide utuh), la, lb (latar saja), ia, ib (isi saja) } berupa kanvas
  siap(X, asp) { this.asp = asp; this.X = X; for (const n in X) if (X[n]) this.tekstur(n, X[n]); }
  gambar(k, p, t) {
    if (this.hilang) return false; const g = this.g, { r, d, o } = resep(k, p); g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const isi = r.isi && this.X.ia;
    if (r.jenis === 'datar') return this.datar(r.isi, t, d, o, 'a', 'b'); if (r.isi) { this.datar(TRANSISI.fade.isi, t, d, 0, isi ? 'la' : 'a', isi ? 'lb' : 'b'); g.clear(g.DEPTH_BUFFER_BIT); }
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); if (r.isi || r.campur) g.depthMask(false);
    for (const l of r.lapis) { const P = this.program(this.ikat(RUANG_V(l.v)), RUANG_F('x' + l.x, l.f, l.blk, l.rata || (r.isi && 1))), b = this.bentuk(l.jala); this.pakai(P, t, d, o, isi ? 'ia' : 'a', isi ? 'ib' : 'b'); g.bindVertexArray(b.a); g.drawElements(g.TRIANGLES, b.n, g.UNSIGNED_INT, 0); }
    g.bindVertexArray(null); g.depthMask(true); g.disable(g.BLEND); return true;
  }
  ikat(v) { return v.replace('in vec2 aq,ac; in vec4 r;', 'layout(location=0) in vec2 aq; layout(location=1) in vec2 ac; layout(location=2) in vec4 r;'); }
  pakai(P, t, d, o, a, b) { const g = this.g; g.useProgram(P); g.uniform1f(P.u.t, t); g.uniform1f(P.u.s, this.asp); g.uniform1f(P.u.o, o); g.uniform2f(P.u.d, d[0], d[1]); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tek[a]); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tek[b]); g.uniform1i(P.u.xa, 0); g.uniform1i(P.u.xb, 1); g.activeTexture(g.TEXTURE0); }
  datar(isi, t, d, o, a, b) { const g = this.g, P = this.program(DATAR_V.replace('in vec2 q;', 'layout(location=0) in vec2 q;'), DATAR_F(isi)), j = this.bentuk([1, 1]); this.pakai(P, t, d, o, a, b); g.disable(g.DEPTH_TEST); g.bindVertexArray(j.a); g.drawElements(g.TRIANGLES, j.n, g.UNSIGNED_INT, 0); g.bindVertexArray(null); g.enable(g.DEPTH_TEST); return true; }
  lepas() { this.g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
