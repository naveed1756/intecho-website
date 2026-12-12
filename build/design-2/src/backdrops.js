// One small WebGL renderer draws every blurred scene at low resolution and copies it into
// the visible slots. The softness is in the picture, so upscaling costs nothing.
import { WebGLRenderer, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

const HEAD = /* glsl */ `
precision highp float;
uniform float uT, uSeed, uExp, uFoot, uSide; uniform vec2 uRes, uM; varying vec2 vUv;
const vec3 EMBER = vec3(.80,.36,.17), BONE = vec3(.95,.88,.78), SLATE = vec3(.16,.22,.30), RUST = vec3(.34,.10,.04);
mat2 R(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*n(p); p=R(.6)*p*2.03+11.; a*=.5; } return s; }
float sm(float a,float b,float k){ float x=max(k-abs(a-b),0.)/k; return min(a,b)-x*x*k*.25; }
// a defocused blade of light: one firm edge, one long falloff
float blade(vec2 p, vec2 c, float a, float len, float w, float soft, float bend){
  vec2 q=R(a)*(p-c); q.y+=bend*q.x*q.x; float d=q.y/w;
  return smoothstep(-soft,soft,d)*exp(-max(d,0.)*1.5)*exp(-pow(abs(q.x)/len,3.)); }
vec3 heat(float i){ return RUST*smoothstep(0.,.25,i)*i*1.6 + EMBER*smoothstep(.1,.7,i)*i + BONE*smoothstep(.45,1.1,i)*i*1.1; }
`;
const TAIL = /* glsl */ `
void main(){
  vec2 p=(vUv-.5)*vec2(uRes.x/uRes.y,1.);
  vec3 c=scene(p);
  float v=1.-dot(vUv-.5,vUv-.5)*.9; c*=v;
  c*=mix(1.,mix(.12,1.,smoothstep(.02,.62,vUv.y)),uFoot);
  // quiet the side the copy sits on: -1 left, 1 right, 2 bottom half (stacked layout)
  float sx=uSide>1.5?1.-vUv.y:uSide<0.?1.-vUv.x:vUv.x; c*=mix(1.,mix(1.,.16,smoothstep(.40,.62,sx)),min(1.,abs(uSide)));
  c=1.-exp(-c*uExp*1.35);
  c=vec3(.036,.036,.038)+c*.95;
  c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)/180.;
  gl_FragColor=vec4(c,1.);
}`;

const SCENES = {
  petals: `vec3 one(vec2 p){ float t=uT*.11;
    p+=.05*vec2(fbm(p*1.6+t),fbm(p*1.6-t+4.))-.025; p-=uM*.025; p-=vec2(uSeed,0.)+vec2(.20,.27)*smoothstep(.75,.5,uRes.x/uRes.y);
    vec3 c=heat(blade(p,vec2(-.50+.03*sin(t*2.),.06+.02*cos(t*3.)),-.78+.07*sin(t*1.7),.50,.30,.20,.9)*1.05);
    c+=heat(blade(p,vec2(-.44+.02*cos(t*2.3),-.10),.34+.06*sin(t*1.3),.27,.15,.10,-1.6)*1.25);
    c+=heat(blade(p,vec2(-.82,.34),-1.1,.42,.24,.8,.4)*.55);
    c+=SLATE*1.5*blade(p,vec2(.60+.03*sin(t*1.9),.16),-2.1+.08*sin(t),.48,.30,.75,.5);
    c+=mix(SLATE,BONE,.35)*.7*blade(p,vec2(.78,.04+.02*cos(t*2.)),-1.9,.34,.16,.5,-.8);
    c+=SLATE*.28*fbm(p*2.+t); return c; }
  vec3 scene(vec2 p){ vec2 o=vec2(.011,.005); return vec3(one(p-o).r,one(p).g,one(p+o).b); }`,
  marble: `vec3 scene(vec2 p){ float t=uT*.06; p=p*1.5+uSeed; vec2 q=vec2(fbm(p+t),fbm(p+5.2-t));
    vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+t),fbm(p+3.2*q+vec2(8.3,2.8)-t)); float f=fbm(p+3.4*r);
    float e=pow(1.-abs(f*2.-1.),7.); vec3 c=SLATE*smoothstep(.3,.85,f)*1.1; c+=EMBER*e*smoothstep(.45,.62,r.x)*1.1;
    c+=BONE*pow(smoothstep(.42,.75,f*q.y*1.9),2.)*.3; return c; }`,
  smoke: `vec3 scene(vec2 p){ float t=uT*.07; p+=vec2(0.,uSeed); vec2 q=vec2(p.x*1.5,p.y*.95-t); vec2 w=vec2(fbm(q*1.3+t),fbm(q*1.3+7.))-.5;
    float d=fbm(q*1.5+w*1.9), l=fbm(q*1.5+w*1.9+vec2(.16,.2)); float rim=max(0.,d-l); float m=smoothstep(.34,.72,d);
    return mix(SLATE,BONE,.25)*m*.55+heat(rim*5.2)*.8*m; }`,
  embers: `vec3 scene(vec2 p){ float t=uT*.07; p=p*1.25+uSeed; vec2 w=vec2(fbm(p*1.3+t),fbm(p*1.3+3.-t)); float f=fbm(p*1.5+w*1.8);
    float v=abs(f-.5); float g=exp(-v*26.); float m=smoothstep(.3,.65,fbm(p*.9+9.+t*.6)); return heat(g*m*1.25)+RUST*.35*m; }`,
  ridge: `vec3 scene(vec2 p){ float t=uT*.05; vec3 c=heat(exp(-length((p-vec2(.12,.12))*vec2(1.,1.5))*3.)*1.15)+SLATE*.45*smoothstep(-.3,.6,p.y);
    c*=.7+.6*fbm(p*2.2+vec2(t,uSeed)); for(int i=0;i<4;i++){ float k=float(i); float y=.20-k*.15+.30*(fbm(vec2(p.x*(1.2+k*.5)+k*7.+uSeed+t*(.4+k*.3),k))-.5);
      float a=smoothstep(y+.05+k*.012,y-.05-k*.012,p.y); c=mix(c,mix(EMBER*.30,vec3(.012),k/3.)+SLATE*.10*(1.-k/3.),a*.93);} return c; }`,
  bokeh: `vec3 scene(vec2 p){ float t=uT*.10; vec3 c=SLATE*.25*fbm(p*2.+t); for(int i=0;i<17;i++){ float k=float(i)+uSeed*13.;
      vec2 o=vec2(h(vec2(k,1.3))-.5,h(vec2(k,7.7))-.5)*vec2(uRes.x/uRes.y+.3,1.1); o+=.04*vec2(sin(t+k),cos(t*1.2+k*2.));
      float r=mix(.05,.17,h(vec2(k,3.1))); float d=length(p-o); float disc=smoothstep(r,r*.72,d)*(.55+.45*smoothstep(r*.3,r,d));
      float b=.22+.5*h(vec2(k,5.))*(.75+.25*sin(t*4.+k*3.)); float pick=h(vec2(k,11.));
      c+=disc*b*(pick<.52?EMBER:pick<.76?BONE*.8:SLATE*2.); } return c; }`,
  glass: `vec3 scene(vec2 p){ float t=uT*.10; float ribs=8.; float f=fract(p.x*ribs+.5)-.5; float bend=f*f*f*1.5+f*.16; vec2 q=vec2(p.x+bend*1.1,p.y)+.05*fbm(p*2.+t);
    vec3 c=heat(blade(q,vec2(.02+.05*sin(t),-.05),-.9+uSeed+.1*sin(t*.7),.75,.34,.22,.6)*1.1)+SLATE*1.1*blade(q,vec2(.2,.3),2.1,.6,.4,.6,.2);
    return c*(.62+.5*smoothstep(.5,.05,abs(f))); }`,
  // folded cloth: bright creases sliding over a dark weave
  silk: `vec3 scene(vec2 p){ float t=uT*.09; p=R(.5+uSeed*.3)*p; float w=fbm(p*1.1+uSeed+t*.5); float a=p.x*5.2+w*7.5+sin(p.y*2.3+t)*.9+t; float b=p.x*2.1-p.y*1.4+w*5.-t*.7;
    float f=pow(.5+.5*sin(a),5.), g=pow(.5+.5*sin(b),3.); float m=smoothstep(.28,.66,fbm(p*1.2+4.-t*.4));
    return SLATE*(.18+g*.9)+BONE*f*g*m*.95+heat(f*(1.-g)*m*.95)*.9; }`,
  // stand-in for a portrait: an unlit head and shoulders with a moving rim light
  figure: `vec3 scene(vec2 p){ float t=uT*.08; float s=uSeed; p.y+=.04; vec2 l=vec2(cos(s),.35+.25*sin(s*1.7));
    float hd=length((p-vec2(.0,.13))*vec2(1.22,1.))-.175; float nk=max(abs(p.x)-.072,abs(p.y+.08)-.12); vec2 b=p-vec2(0.,-.52); float sh=length(b*vec2(.78,1.))-.36;
    float d=sm(sm(hd,nk,.06),sh,.12); float body=smoothstep(.045,-.045,d);
    vec3 bg=heat(exp(-length(p-l*vec2(.42,.45))*2.3)*(.72+.5*fbm(p*2.+t+s)))+SLATE*.55*fbm(p*1.6-t);
    float rim=exp(-abs(d+.02)*26.)*smoothstep(-.1,.9,dot(normalize(p-vec2(0.,-.02)),normalize(l))); return mix(bg,vec3(.018),body*.96)+heat(rim*.95)*.75; }`,
};

export class Backdrops {
  constructor({ still }) {
    this.still = still;
    this.r = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.geo = new PlaneGeometry(2, 2);
    this.slots = [];
    this.mats = {};
    this.mouse = new Vector2();
    this.io = new IntersectionObserver((es) => es.forEach((e) => { e.target._slot.on = e.isIntersecting; e.target._slot.dirty = true; }), { rootMargin: '15%' });
  }
  material(name) {
    return (this.mats[name] ??= new ShaderMaterial({
      defines: { OCT: 4 },
      uniforms: { uT: { value: 0 }, uSeed: { value: 0 }, uExp: { value: 1 }, uFoot: { value: 0 }, uSide: { value: 0 }, uRes: { value: new Vector2() }, uM: { value: this.mouse } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: HEAD + SCENES[name] + TAIL,
      depthTest: false,
    }));
  }
  add(canvas) {
    const d = canvas.dataset;
    const s = { canvas, ctx: canvas.getContext('2d'), scene: d.bg, seed: +(d.seed || 0), exp: +(d.exp || 1), foot: +(d.foot || 0), side: +(d.side || 0), max: +(d.max || 420), on: false, dirty: true };
    canvas._slot = s;
    this.slots.push(s);
    this.size(s);
    this.io.observe(canvas);
    return s;
  }
  size(s) {
    const w = s.canvas.clientWidth, h = s.canvas.clientHeight;
    if (!w || !h) return;
    const k = Math.min(1, s.max / Math.max(w, h));
    s.canvas.width = s.w = Math.round(w * k);
    s.canvas.height = s.h = Math.round(h * k);
    s.dirty = true;
  }
  resize() {
    this.slots.forEach((s) => this.size(s));
  }
  draw(time) {
    for (const s of this.slots) {
      if (!s.on || !s.w || (this.still && !s.dirty)) continue;
      s.dirty = false;
      const m = this.material(s.scene), u = m.uniforms;
      u.uT.value = this.still ? 12 : time + 12; u.uSeed.value = s.seed; u.uExp.value = s.exp; u.uFoot.value = s.foot; u.uSide.value = s.side && s.h > s.w ? 2 : s.side; u.uRes.value.set(s.w, s.h);
      if (!this.mesh) { this.mesh = new Mesh(this.geo, m); this.mesh.frustumCulled = false; this.scene = new Scene(); this.scene.add(this.mesh); }
      this.mesh.material = m;
      const c = this.r.domElement;
      if (c.width < s.w || c.height < s.h) this.r.setSize(Math.max(c.width, s.w), Math.max(c.height, s.h), false);
      this.r.setViewport(0, 0, s.w, s.h);
      this.r.render(this.scene, this.cam);
      s.ctx.drawImage(c, 0, c.height - s.h, s.w, s.h, 0, 0, s.w, s.h);
    }
  }
}
