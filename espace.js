// L'espace, calculé pixel par pixel : une Terre, une lune, une géante à anneaux, un monde rouge, un trou de ver et un trou noir. Aucune bibliothèque.
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;
#define MODE MODEZ
uniform vec2 R,O;uniform float T,L,Z,V,W,Hm,Tu;uniform vec3 C,K1,K2,S,A[5];uniform mat3 M;uniform int N;uniform sampler2D Jour,Nuages,Nuit;uniform vec2 P;
out vec4 o;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

/* ---- Ciel ---- */
vec3 stars(vec3 d,float k,float amount){vec3 q=d*k,i=floor(q),r=h33(i);if(r.z>amount)return vec3(0);
 float m=length(fract(q)-(.25+.5*r)),b=h3(i+7.);return mix(vec3(.62,.78,1.),vec3(1.,.93,.85),b)*(smoothstep(.10,.0,m)*(.25+b*b*1.9));}
// La brume : noir profond, longues nappes bleues et violettes qui se déforment lentement
vec3 brume(vec3 d){vec3 q=d*1.35+vec3(T*.006,-T*.004,T*.009);float w=fbm(q+3.1);vec3 g=q*1.7+vec3(w*2.1,w*1.3,-w*1.7);float a=fbm(g),b=fbm(g*2.3+vec3(-T*.011,T*.007,2.)),nappe=smoothstep(.40,.74,a*.72+b*.34),fil=pow(1.-abs(2.*b-1.),7.)*smoothstep(.38,.62,a);
 return mix(K2,K1,smoothstep(.3,.7,b))*(nappe*nappe*.15+fil*.035*nappe)+vec3(.003,.004,.012)*smoothstep(.25,.6,w);}
vec3 sky(vec3 d){vec3 s=M[0]*P.x+M[1]*P.y;vec3 c=brume(normalize(d+s*.03));float voile=1.-min(1.,dot(c,vec3(1.6)));
 // Chaque couche d'étoiles suit la souris à sa façon : les proches bougent plus
 c+=(stars(normalize(d+s*.02),190.,.2)*.5+stars(normalize(d+s*.05),100.,.17)*1.)*(.35+.65*voile)+stars(normalize(d+s*.10),46.,.1)*1.8+stars(normalize(d+s*.21),24.,.035)*1.7;
 if(W<.05){float q=T/9.,z=fract(q),n=floor(q);vec3 X=normalize(h33(vec3(n,3.,9.))-.5),Y=normalize(cross(X,h33(vec3(n,8.,1.))-.5));float x=dot(d,Y),l=abs(dot(d,cross(X,Y))),t=mix(-.6,.6,z*4.);
  if(dot(d,X)>0.&&z<.25)c+=vec3(.8,.9,1.)*smoothstep(.0024,.0,l)*smoothstep(t-.2,t,x)*step(x,t)*1.4;}
 return c;}

#if MODE>0
/* ---- Astres : n est tourné vers nous (x droite, y haut, z vers l'œil) ---- */
// Lecture lissée : la carte reste nette même agrandie
vec3 net(sampler2D s,vec2 uv,float lod){if(lod>.2)return textureLod(s,uv,lod).rgb;vec2 z=vec2(textureSize(s,0)),p=uv*z,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;vec2 a=(c-1.)/z,b=(c+w2/w)/z,e=(c+2.)/z;
 vec3 r=textureLod(s,vec2(b.x,a.y),0.).rgb*w.x*w0.y+textureLod(s,vec2(a.x,b.y),0.).rgb*w0.x*w.y+textureLod(s,b,0.).rgb*w.x*w.y+textureLod(s,vec2(e.x,b.y),0.).rgb*w3.x*w.y+textureLod(s,vec2(b.x,e.y),0.).rgb*w.x*w3.y;return max(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.);}
vec3 terre(vec3 n,float px){vec3 p=n;p.xy=rot(.36)*p.xy;p.yz=rot(-.32)*p.yz;float la=asin(clamp(p.y,-1.,1.)),lo=atan(p.x,p.z)+Tu;
 vec2 uv=vec2(lo/6.28318+.5,.5-la/3.14159),un=uv+vec2(T*.00035,0.);float tx=float(textureSize(Jour,0).x),biais=max(0.,-log2(max(n.z,.05))-.4),lod=max(0.,log2(tx*.5/(2.*px))+biais);float g1=n3(p*150.),g2=n3(p*330.+5.),fin=smoothstep(110.,420.,px)*smoothstep(.12,.5,n.z);vec3 t=net(Jour,uv+vec2(g1-.5,g2-.5)*.00035*fin,lod);t*=1.+(g1*.6+g2*.4-.5)*.30*fin*smoothstep(.02,.1,t.r-t.b+.05);
 float mer=smoothstep(.015,.085,t.b-t.r);t=pow(t,vec3(1.45))*1.35;t=mix(vec3(dot(t,vec3(.3,.59,.11))),t,.62);t=mix(t*vec3(1.06,1.,.92),vec3(.004,.007,.014)+vec3(dot(t,vec3(.1,.3,.35)))*vec3(.35,.46,.62),mer);
 float ln=max(0.,log2(1024./(2.*px))+biais);vec3 pn=p*46.+vec3(T*.012,0.,0.);float d1=0.,d2=0.;if(px>60.){d1=fbm(pn);d2=fbm(pn*3.7+11.);}vec2 ec=vec2(d1-.47,d2-.47)*vec2(.0016,.0012)*smoothstep(60.,200.,px)*smoothstep(.1,.45,n.z);float nu=net(Nuages,un+ec,ln).r;
 float bordn=smoothstep(.03,.30,nu)*(1.-smoothstep(.72,.98,nu));nu+=smoothstep(.05,.4,n.z)*((d1-.47)*.50+(d2-.47)*.34*fin)*(bordn*.85+.12*smoothstep(.05,.3,nu));nu=smoothstep(.12,.92,nu);
 float so=textureLod(Nuages,un+vec2(-S.x,S.y)*.0035,ln+1.).r,l=dot(n,S);
 vec3 c=t*(1.-so*.6);float mi=max(dot(reflect(-S,n),vec3(0,0,1)),0.);c+=mer*vec3(.62,.76,1.)*(pow(mi,90.)*.07+pow(mi,14.)*.02);
 c=mix(c,vec3(.60,.62,.65)*(.55+.52*nu+(d2-.47)*.28*fin),nu*.88*smoothstep(.0,.22,n.z));
 float j=smoothstep(-.09,.30,l);vec3 r=c*j*(.28+1.15*max(l,0.));r+=c*vec3(1.,.34,.10)*exp(-pow((l-.05)*8.,2.))*.3;
 vec3 v=textureLod(Nuit,uv,max(0.,lod-1.)).rgb;float ville=smoothstep(.16,.85,v.r);r+=vec3(1.,.66,.30)*ville*(1.-smoothstep(-.14,.05,l))*(1.-nu*.75)*(1.5+.25*sin(T*1.7+uv.x*900.));
 r+=vec3(.012,.022,.05)*(1.-j);
 float b=pow(1.-max(n.z,0.),2.4);r+=vec3(.26,.40,.66)*b*smoothstep(-.28,.5,l)*.62+vec3(.9,.42,.2)*b*exp(-pow((l+.03)*6.,2.))*.22;return r;}
float crat(vec3 p){vec3 i=floor(p-.5),f=p-i;float h=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2),q=h33(i+g);float r=.12+.24*q.x*q.x,d=length(g+.25+q*.5-f)/r;if(d<1.5)h+=(smoothstep(.0,.9,d)-1.)*step(d,.9)*r+exp(-pow((d-1.)*5.,2.))*r*.42;}return h;}
float hl(vec3 p){return crat(p*3.)*.9+crat(p*7.+3.)*.36+crat(p*16.+9.)*.15+fbm(p*9.)*.05;}
vec3 lune(vec3 n,float px){vec3 p=n;p.xz=rot(T*.012+1.)*p.xz;float e=max(.004,1.7/px);vec3 a=normalize(cross(n,vec3(.13,.99,.05))),b=cross(n,a);vec3 pa=a,pb=b;pa.xz=rot(T*.012+1.)*pa.xz;pb.xz=rot(T*.012+1.)*pb.xz;
 float g[3];for(int i=0;i<3;i++)g[i]=hl(p+(i==1?pa*e:i==2?pb*e:vec3(0)));vec3 m=normalize(n-(a*(g[1]-g[0])+b*(g[2]-g[0]))/e*.6);float mer=smoothstep(.42,.6,fbm(p*1.7+2.));float l=max(dot(m,S),0.)*smoothstep(-.05,.12,dot(n,S));
 return mix(vec3(.60,.585,.57),vec3(.27,.275,.30),mer)*(.86+.3*n3(p*34.))*l*1.45+vec3(.004,.006,.013);}
vec3 rouge(vec3 n,float px){vec3 p=n;p.xy=rot(-.3)*p.xy;p.xz=rot(T*.014)*p.xz;float a=fbm(p*2.1+3.),b=fbm(p*6.+a*2.),f=1.-abs(2.*fbm(p*vec3(2.3,4.6,2.3)+9.)-1.);float e=max(.006,1.5/px);
 vec3 u=normalize(cross(n,vec3(.1,1.,.03))),w=cross(n,u);float h=fbm(p*7.),hx=fbm((p+u*e)*7.),hy=fbm((p+w*e)*7.);vec3 m=normalize(n-(u*(hx-h)+w*(hy-h))/e*.032);
 vec3 c=mix(vec3(.34,.10,.055),vec3(.80,.36,.19),smoothstep(.3,.66,a));c=mix(c,vec3(.93,.60,.40),smoothstep(.5,.72,b)*.55);c*=1.-.62*smoothstep(.93,.99,f);c=mix(c,vec3(.95,.93,.92),smoothstep(.90,.95,abs(p.y)+b*.06));
 float l=dot(m,S);return c*max(l,0.)*1.5*smoothstep(-.06,.1,dot(n,S))+vec3(.9,.42,.26)*pow(1.-max(n.z,0.),3.)*smoothstep(-.2,.5,dot(n,S))*.55;}
const vec3 AX=vec3(.33,.90,.285);
vec3 geante(vec3 n){vec3 a=normalize(AX);float y=dot(n,a);vec3 p=n*2.;p.xz=rot(T*.02)*p.xz;float w=fbm(p*1.4+vec3(T*.012,0,0)),k=y*7.+w*1.5;
 float b=n3(vec3(k,1.,1.)),d=n3(vec3(k*3.1+w*2.,5.,2.));vec3 c=mix(vec3(.30,.27,.55),vec3(.80,.74,.90),smoothstep(.2,.8,b));c=mix(c,vec3(.98,.84,.76),smoothstep(.55,.9,d)*.6);c*=.82+.3*d;
 float l=dot(n,S),q=-dot(n,a)/dot(S,a);float om=1.;if(q>0.){float r=length(n+S*q);om=1.-.62*smoothstep(1.35,1.45,r)*smoothstep(2.32,2.2,r)*(.45+.55*n3(vec3(r*22.,1.,3.)));}
 return c*max(l,0.)*1.3*smoothstep(-.05,.15,l)*om+vec3(.45,.42,.98)*pow(1.-max(n.z,0.),3.)*smoothstep(-.2,.6,l)*.75+c*.008;}

vec3 vivant(vec3 n,float px){vec3 p=n;p.xy=rot(.42)*p.xy;p.xz=rot(T*.045)*p.xz;float w=fbm(p*1.5+vec3(0.,T*.02,0.));vec3 q=p*vec3(1.7,2.9,1.7)+vec3(w*2.6,-w*1.5,w*1.9);float a=fbm(q+vec3(T*.035,0.,0.)),b=fbm(q*2.2-vec3(0.,T*.05,T*.02)),l=dot(n,S);
 float voile=pow(1.-abs(2.*a-1.),6.),fil=pow(1.-abs(2.*b-1.),9.);vec3 c=mix(vec3(.010,.028,.14),vec3(.03,.24,.92),smoothstep(.34,.68,a));c=mix(c,vec3(.42,.16,.98),smoothstep(.46,.72,b)*.8);
 c+=vec3(.30,.78,1.)*voile*.62+vec3(.86,.74,1.)*fil*voile*1.25;
 // De petites lueurs s'allument et s'éteignent
 vec3 g=p*19.,i=floor(g),r=h33(i);float e=length(fract(g)-(.25+.5*r));c+=vec3(.75,.92,1.)*smoothstep(.16,.0,e)*step(r.z,.30)*pow(.5+.5*sin(T*(.5+r.x)+r.y*40.),4.)*1.6*smoothstep(30.,90.,px);
 c*=.42+.95*smoothstep(-.35,.8,l);c+=vec3(.10,.30,.95)*pow(max(n.z,0.),5.)*.20;
 float f=1.-max(n.z,0.),mi=max(dot(reflect(-S,n),vec3(0,0,1)),0.);c+=vec3(.36,.62,1.)*pow(f,2.6)*(.55+.75*smoothstep(-.3,.6,l))+vec3(.62,.36,1.)*pow(f,3.4)*smoothstep(.3,-.6,l)*.9;return c+vec3(.9,.96,1.)*(pow(mi,140.)*1.1+pow(mi,18.)*.10);}
/* ---- Pose une sphère, son atmosphère et ses anneaux sur l'image ---- */
void astre(inout vec3 col,vec3 d,int i){vec3 a=A[i];if(a.z<.0005)return;float len=sqrt(1.3225+dot(a.xy,a.xy)),r=a.z/sqrt(len*len+a.z*a.z);vec3 c=vec3(a.xy,1.15)/len;
 float k=dot(d,c),px=a.z*R.y;vec3 e=d*k-c;float q=length(e);if(i!=2&&(q>r*(i==4?2.1:1.6)||k<0.))return;
 vec3 ez=-c,ex=normalize(cross(vec3(0,1,0),c)),ey=cross(c,ex);
 vec4 an=vec4(0);float ta=0.;if(i==2){if(q>r*2.6||k<0.)return;vec3 ax=normalize(AX),x=ex*ax.x+ey*ax.y+ez*ax.z;ta=dot(c,x)/dot(d,x);vec3 w=(d*ta-c)/r;float g=length(w);if(ta>0.&&g>1.32&&g<2.36){vec3 y=vec3(dot(w,ex),dot(w,ey),dot(w,ez));float f=.30+.7*n3(vec3(g*30.,1.,3.))*(.7+.5*n3(vec3(g*95.,4.,3.)));float ab=mix(1.,.8,smoothstep(120.,40.,px));f=mix(.62,f,ab);f*=smoothstep(1.32,1.42,g)*smoothstep(2.36,2.24,g)*(1.-.88*smoothstep(.045,.02,abs(g-1.94)));
   float s=dot(y,S),om=s<0.?smoothstep(.94,1.05,length(y-S*s)):1.;an=vec4(mix(vec3(.46,.45,.68),vec3(.94,.86,.86),f)*f*(.05+.95*om),f*.86);}}
 float bord=smoothstep(r+1.1/R.y,r-1.1/R.y,q),D=r*r-q*q,ts=k-sqrt(max(D,0.));bool devant=ta<k;
 if(i==2&&!(devant))col=col*(1.-an.a)+an.rgb;
 vec3 dir=q>1e-5?e/q:vec3(0,1,0),nd=vec3(dot(dir,ex),dot(dir,ey),dot(dir,ez));
 if(i==0){float f=max(q-r,0.)/r;col+=vec3(.22,.38,.72)*exp(-f*26.)*smoothstep(-.45,.7,dot(nd,S))*.42*(1.-bord)+vec3(.12,.20,.5)*exp(-f*7.)*smoothstep(-.3,.9,dot(nd,S))*.05*(1.-bord);}
 if(i==4){float f=max(q-r,0.)/r;col+=(vec3(.16,.42,1.)*exp(-f*9.)*.42+vec3(.45,.2,1.)*exp(-f*3.6)*.10)*(1.-bord);}
 if(i==3){float f=max(q-r,0.)/r;col+=vec3(.9,.38,.22)*exp(-f*22.)*smoothstep(-.4,.7,dot(nd,S))*.4*(1.-bord);}
 if(bord>0.){vec3 w=(d*ts-c)/r;vec3 n=normalize(vec3(dot(w,ex),dot(w,ey),dot(w,ez)));vec3 x=i==0?terre(n,px):i==1?lune(n,px):i==2?geante(n):i==4?vivant(n,px):rouge(n,px);col=mix(col,x,bord);}
 if(i==2&&devant)col=col*(1.-an.a)+an.rgb;
 if(i==4)for(int z=0;z<2;z++){vec3 ax=normalize(z==0?vec3(-.30,.90,.34):vec3(.46,.80,.40)),x=ex*ax.x+ey*ax.y+ez*ax.z;float tt=dot(c,x)/dot(d,x);if(tt<=0.)continue;vec3 w=(d*tt-c)/r;float g=length(w),rayon=z==0?1.42:1.66,ep=max(z==0?.013:.008,1.1/px);float li=exp(-pow((g-rayon)/ep,2.));if(li<.004)continue;
   vec3 y=normalize(vec3(dot(w,ex),dot(w,ey),dot(w,ez))),u1=normalize(cross(ax,vec3(0,0,1))),u2=cross(ax,u1);float an2=atan(dot(y,u2),dot(y,u1)),pu=pow(.5+.5*cos(an2-T*(z==0?.55:-.38)),18.);bool derr=tt>=k;if(derr&&q<r)continue;vec3 lu=mix(vec3(.28,.58,1.),vec3(.66,.42,1.),z==0?.15:.8);col+=(lu*(.40+.35*pu)+vec3(.9,.95,1.)*pu*1.3)*li*(derr?.45:1.);}}

#endif
#if MODE==2
/* ---- Trou noir : la lumière est réellement courbée ---- */
float streak(vec2 u,float r,float t){float w=9./pow(r,1.5);u=rot(w*t)*u;float a=n3(vec3(u*1.7,r*2.6)),b=n3(vec3(u*3.6+5.,r*7.)),d=n3(vec3(u*7.+9.,r*17.));return a*.5+b*.32+d*.18;}
vec4 disk(vec3 p,vec3 v){float r=length(p.xz);if(r<2.35||r>9.5)return vec4(0);vec2 u=p.xz/r;float a=fract(T/16.),b=fract(a+.5),m=abs(a*2.-1.);float k=mix(streak(u,r,a*3.2),streak(u,r,b*3.2),m);
 float dens=clamp((k-.32)*2.5,0.,1.)*smoothstep(2.35,3.1,r)*smoothstep(9.5,4.6,r),heat=smoothstep(8.6,2.6,r);
 vec3 c=mix(K2,K1,smoothstep(0.,.5,heat));c=mix(c,mix(K1,vec3(1.),.8),smoothstep(.5,1.,heat));float dop=1.+.52*dot(vec3(-u.y,0.,u.x),-v);
 return vec4(c*(.35+heat*heat*3.1)*pow(max(dop,.1),2.8)*dens,clamp(dens*1.15,0.,.94));}
vec3 trou(vec3 v,float j){vec3 p=C;float b=dot(p,v),q=b*b-dot(p,p)+400.;if(dot(p,p)>400.){if(q<0.||b>0.)return sky(v);p+=v*(-b-sqrt(q));}
 vec3 x=cross(p,v);float h2=dot(x,x),tr=1.;vec3 col=vec3(0);bool eaten=false;
 for(int i=0;i<N;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.02){eaten=true;break;}if(r>20.5&&dot(p,v)>0.)break;if(tr<.02)break;
  float s=min(.045+.125*(r-.75),1.9);if(i==0)s*=.5+j;v+=-1.5*h2*p/(r2*r2*r)*s;vec3 q=p+v*s;
  if(p.y*q.y<0.){vec4 d=disk(mix(p,q,p.y/(p.y-q.y)),normalize(v));col+=tr*d.rgb;tr*=1.-d.a;}
  col+=tr*s*exp(-abs(q.y)*3.4)*smoothstep(1.4,2.8,r)*smoothstep(10.,3.,r)*mix(K1,K2,.45)*.27;col+=tr*s*exp(-abs(r-1.52)*9.)*mix(K1,vec3(1.),.3)*.15;p=q;}
 if(!eaten)col+=tr*sky(normalize(v));return col;}

#endif
#if MODE==0
/* ---- Trou de ver : V de 0 (brume) à 1 (sortie) ---- */
vec3 ver(vec2 u){float ap=smoothstep(.04,.42,V),vit=T*.35+ap*ap*5.+V*V*V*14.;u+=.05*vec2(sin(T*.7+V*4.),cos(T*.6+V*3.))*ap;float r=length(u)+1e-4,rr=max(r,.004);
 float z=mix(.0,.62,ap)/rr,a=atan(u.y,u.x)+z*.33+V*2.;vec2 k=vec2(cos(a),sin(a));
 float f=n3(vec3(k*2.2,z*1.3+vit))*.55+n3(vec3(k*5.5,z*2.6+vit*1.7))*.3+n3(vec3(k*13.,z*4.+vit*2.4))*.15;
 float fil=pow(smoothstep(.42,.86,f),1.6),tr=pow(n3(vec3(k*26.,z*.55+vit*.9)),9.)*3.2,prof=smoothstep(.0,.16,r)*exp(-z*.14),on=.5+.5*sin(z*5.+vit*6.+f*5.);
 vec3 c=mix(K2,K1,smoothstep(.3,.75,f+.12*sin(a*3.+z)))*(fil*2.3+.09*on*on)+mix(K1,vec3(1),.6)*tr;c*=prof*ap*(1.+V*.7);
 vec2 m=u*rot(T*.05);float br=fbm(vec3(m*2.4,T*.10));c+=mix(K2,K1,smoothstep(.35,.65,br))*pow(br,3.)*1.5*smoothstep(.1,.75,r)*(1.-ap);
 // Au bout : la Terre qui grandit dans la lumière
 c+=vec3(.55,.78,1.)*exp(-r*mix(30.,3.2,smoothstep(.55,1.,V)))*1.9*smoothstep(.3,1.,V);return c;}

#endif
void main(){vec2 u0=(gl_FragCoord.xy-.5*R)/R.y;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 col;
 
#if MODE==0
 col=ver(u0);
#else
 {vec3 v=normalize(M*vec3(u0-O,Z));
#if MODE==2
 col=trou(v,j);
#else
 col=sky(v);
#endif

  if(W>.03)for(int i=1;i<9;i++){vec3 e=normalize(v+M[2]*(float(i)+j)*W*.03);col+=(stars(e,34.,.08)*1.4+stars(e,90.,.18))*W*(1.-float(i)/9.);}
  if(W>.03){vec2 e=(u0-vec2(.06,.02))*rot(-.22);e.y*=1.5;float g=log(length(e)+.02)*1.25-T*.9,k=fract(g);col+=mix(K1,K2,h3(vec3(floor(g),1.,2.)))*(smoothstep(.0,.05,k)*smoothstep(.11,.05,k))*W*.30;}
  vec3 d=normalize(vec3(u0,1.15));astre(col,d,3);astre(col,d,4);astre(col,d,2);astre(col,d,1);astre(col,d,0);}
#endif

 col=1.-exp(-col*1.35);col*=L*(1.-.22*dot(u0,u0));col+=(j-.5)/255.;o=vec4(col,1.);}`;

export function creerEspace(canvas, { calme = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s };
  const ext = gl.getExtension('KHR_parallel_shader_compile'); let casse = false; gl.bindVertexArray(gl.createVertexArray());
  const progs = [0, 1, 2].map(m => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FRAG.replace('MODEZ', m))); gl.linkProgram(p); return { p, pret: false, U: null } });
  const pret = m => { const q = progs[m]; if (q.pret) return true; if (ext && !gl.getProgramParameter(q.p, ext.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(q.p), ...gl.getAttachedShaders(q.p).map(s => gl.getShaderInfoLog(s))); if (m < 2) casse = true; return false } q.U = lieux(q.p); gl.useProgram(q.p); gl.uniform1i(q.U.Jour, 0); gl.uniform1i(q.U.Nuages, 1); gl.uniform1i(q.U.Nuit, 2); return q.pret = true };
  const lieux = prog => Object.fromEntries(['R', 'O', 'T', 'L', 'Z', 'V', 'W', 'Hm', 'Tu', 'C', 'K1', 'K2', 'S', 'A', 'M', 'N', 'P', 'Jour', 'Nuages', 'Nuit'].map(n => [n, gl.getUniformLocation(prog, n)]));
  let pretes = 0;
  const pose = (i, src) => { gl.activeTexture(gl.TEXTURE0 + i); if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) } else { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(i ? [0, 0, 0, 255] : [6, 18, 44, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) } };
  const charger = (i, url, fini) => { const im = new Image(); im.onload = () => (im.decode?.() ?? Promise.resolve()).catch(() => 0).then(() => { pose(i, im); fini?.() }); im.src = url };
  // D'abord une Terre légère, tout de suite ; puis la version fine, sur les écrans qui le méritent
  ['terre', 'nuages', 'nuit'].forEach((n, i) => { pose(i, null); charger(i, `images/${n}.jpg`, () => { pretes++ }) });
  if (!(innerWidth < 800) && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 && !navigator.connection?.saveData) setTimeout(() => charger(0, 'images/terre-hd.jpg', () => { pretes++ }), 1500);
  const petit = () => innerWidth < 800 || matchMedia('(pointer: coarse)').matches;
  // Budget de pixels : il baisse tout seul si l'appareil peine, il remonte s'il a de la marge.
  let echelle = 1, plafond = 1, reprise = 0, rythme = 17, baisses = 0, depart = 0, mesures = [], moyenne = 16, dernier = 0, temps = 0, essais = 0, perdu = false, lentes = 0, rates = 0;
  const taille = () => {
    const budget = (petit() ? 900000 : 3000000) * echelle, ratio = innerWidth / innerHeight, h = Math.min(Math.sqrt(budget / ratio), innerHeight * Math.min(devicePixelRatio, 2)), w = h * ratio;
    canvas.width = Math.max(96, Math.round(w)); canvas.height = Math.max(96, Math.round(h)); gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const abandon = () => { perdu = true; document.documentElement.classList.add('sans-3d') };
  taille(); addEventListener('resize', taille, { passive: true }); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); abandon() });
  return {
    pret: () => pret(1) && (pretes > 2 || performance.now() > 9000),
    dessiner(vue, maintenant) {
      if (casse && !perdu) abandon(); if (perdu) return false; let mode = vue.ver >= 0 ? 0 : vue.loin < 400 ? 2 : 1; if (!pret(mode)) { if (mode === 2 && pret(1)) mode = 1; else { dernier = maintenant; return true } } if (mode === 0) pret(1); else if (mode === 1) pret(2); const U = progs[mode].U; gl.useProgram(progs[mode].p);
      const brut = maintenant - dernier, dt = Math.min(100, brut); dernier = maintenant; temps += dt / 1000 * (calme ? .6 : 1); moyenne += (dt - moyenne) * .06; essais++;
      // Appareil très lent : repéré en quelques images. Sinon, réglage doux.
      if (brut > 90 && essais > 8) { lentes++; if (brut > 500) rates++; if (lentes >= 5) { lentes = 0; if (echelle > .12) { echelle = Math.max(.1, echelle * .5); mesures = []; taille() } else rates++ } if (rates > 5) abandon() } else { lentes = 0; rates = 0 }
      // On juge sur l'image du milieu : un à-coup de chargement ne fait plus baisser la netteté
      if (brut < 250) mesures.push(brut); if (mesures.length >= 50) { const l = mesures.sort((a, b) => a - b), m = l[25], vite = l[8]; mesures = []; if (vite > 3) rythme = Math.min(rythme * 1.02, Math.max(4, vite), 17.5); const avant = echelle;
        if (m > Math.max(rythme * 1.45, 21)) { if (!baisses++) depart = m; if (baisses > 3 && m > depart * .85) { echelle = 1; plafond = 1; rythme = m; baisses = 0 } else { plafond = Math.max(.2, echelle * .9); reprise = maintenant + 20000; echelle = Math.max(.2, echelle * .8) } }
        else { baisses = 0; if (maintenant > reprise) plafond = 1; if (m < Math.max(rythme * 1.25, 14)) echelle = Math.min(plafond, echelle * 1.2) }
        if (echelle !== avant) taille() }
      const e = vue.haut, a = vue.tour, d = vue.loin, c = [Math.cos(e) * Math.sin(a) * d, Math.sin(e) * d, Math.cos(e) * Math.cos(a) * d], f = c.map(x => -x / d), rx = [f[2], 0, -f[0]], rl = Math.hypot(...rx) || 1; let r = rx.map(x => -x / rl);
      let u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; if (u[1] < 0) { u = u.map(x => -x) }
      const s = Math.sin(vue.penche), k = Math.cos(vue.penche); [r, u] = [r.map((x, i) => x * k + u[i] * s), u.map((x, i) => x * k - r[i] * s)];
      const sl = Math.hypot(vue.sx, vue.sy, vue.sz);
      gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform1f(U.T, temps + 40); gl.uniform2f(U.P, (vue.ox ?? 0) + Math.sin(temps * .11) * .12, -(vue.oy ?? 0) + Math.cos(temps * .09) * .08); gl.uniform1f(U.L, vue.lumiere); gl.uniform1f(U.Z, 1.15 - (vue.file ?? 0) * .22); gl.uniform1f(U.V, vue.ver ?? -1); gl.uniform1f(U.W, vue.file ?? 0); gl.uniform1f(U.Tu, vue.spin + temps * .016);
      gl.uniform3f(U.C, ...c); gl.uniformMatrix3fv(U.M, false, [...r, ...u, ...f]); gl.uniform2f(U.O, vue.x, vue.y); gl.uniform3f(U.K1, vue.r1, vue.g1, vue.b1); gl.uniform3f(U.K2, vue.r2, vue.g2, vue.b2); gl.uniform3f(U.S, vue.sx / sl, vue.sy / sl, vue.sz / sl);
      gl.uniform3fv(U.A, [vue.tx, vue.ty, vue.tr, vue.lx, vue.ly, vue.lr, vue.gx, vue.gy, vue.gr, vue.mx, vue.my, vue.mr, vue.ax, vue.ay, vue.ar]); gl.uniform1i(U.N, petit() ? 64 : 96); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    etat: () => ({ echelle, moyenne: +moyenne.toFixed(1), l: canvas.width, h: canvas.height, pretes }),
  };
}
