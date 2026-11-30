// P1 carved head and tail, dimensions in mm. Coordinates are longitudinal y,
// assembly height z, and transverse x. Each STL retains this common reference.
variant = 1; // 1: abbey grotesque, 2: heraldic lindworm
part = "head";
view_mode = "solid"; // solid or projection
$fn=36;
module plate(p) {linear_extrude(6,center=true) polygon(p);}
module bore(y,z,d) {translate([y,z,-24]) cylinder(h=48,d=d,$fn=64);}
// Swept elliptical sections: [y,z,x, in-plane radius, transverse radius].
function tangent(a,i)=let(t=a[min(i+1,len(a)-1)]-a[max(0,i-1)],l=norm([t[0],t[1]])) [t[0]/l,t[1]/l];
function ring(a,i,n)=let(t=tangent(a,i),p=a[i]) [for(j=[0:n-1]) let(c=cos(360*j/n),s=sin(360*j/n)) [p[0]-t[1]*p[3]*c,p[1]+t[0]*p[3]*c,p[2]+p[4]*s]];
module sweep(a,n=24) {
 m=len(a); polyhedron(points=[for(i=[0:m-1])each ring(a,i,n)],
 faces=concat([[for(j=[0:n-1])j]], [for(i=[0:m-2],j=[0:n-1])each let(u=i*n+j,v=i*n+(j+1)%n) [[u,u+n,v+n],[u,v+n,v]]],[[for(j=[n-1:-1:0])(m-1)*n+j]]),convexity=14);
}
module gem(y,z,x,ry,rz,rx,tilt=0){translate([y,z,x])rotate([0,0,tilt])scale([ry,rz,rx])sphere(1,$fn=28);}
module mirror_pair(){children();mirror([0,0,1])children();}
module crown(){
 // A pair of long separated horns and a shorter set of swept cheek horns.
 if(variant==1)
 sweep([[-69,185,4,4.7,4],[-66,189,6,4,3.4],[-61,192,8,3.3,2.9],[-56,193.7,10,2.5,2.1],[-52,196.5,12,1.65,1.4],[-50,200,12.8,.85,.8],[-50,203,13,.16,.16]]);
 else
 sweep([[-69,185,4,4.4,4],[-66,190,6,4,3.6],[-67,195,8,3.1,2.8],[-69,200,10,2.2,2],[-67.8,204,11,1.35,1.3],[-64,207,12,.18,.18]]);
 sweep([[-67,179,5,3.7,3],[-63,180,8,3,2.6],[-59,182,10,2.2,1.9],[-55,184,11,1.25,1.1],[-52,186,11.5,.15,.15]]);
 // Malar ridge and angled brow frame the functional eye bore.
 sweep([[-79,177.8,5,1,1],[-75,178.5,6.5,1.5,1.5],[-70,179.8,7.1,2,1.5],[-65,182,6.2,.5,.6]]);
 sweep([[-80,182.4,4.6,.65,.7],[-77,183.3,6.1,1.6,1.65],[-73,185,6.8,1.8,1.75],[-69,186.2,5.4,1,1]]);
}
module flesh(a){ for(i=[0:len(a)-2]) hull(){for(j=[i:i+1])let(p=a[j]) gem(p[0],p[1],p[2],min(4,p[3]),p[3],p[4]);} }
module skull(){
 // Volumes run from the throat into the skull, then into a separate muzzle and jaw.
 flesh([[-43,152,0,4,2.9],[-48,157,0,5.8,3.6],[-51,164,0,6.5,4.6],[-54,170,0,6.8,5.4],[-58,175,0,6.5,6],[-65,178,0,6.6,6.8],[-72,181,0,7.5,7.2],[-76,181,0,6,6],[-81,180,0,3.6,5],[-88,178.7,0,2.9,4.2],[-93,178.5,0,3.3,4.6],[-96,177.8,0,2.5,3.6],[-97.3,177.7,0,1.15,2.2]]);
 sweep(variant==1?[[-66,178,0,4.4,5.6],[-70,173.7,0,3.3,4.8],[-76,169.5,0,2.45,3.7],[-84,167.8,0,1.95,3.2],[-90,168.5,0,1.45,2.3],[-93,170,0,.65,1.25]]:[[-66,178,0,4.2,5.6],[-70,172,0,3.6,4.8],[-74,166.4,0,2.6,3.9],[-80,162.6,0,2.1,3],[-86,162.5,0,1.6,2.6],[-89,164,0,.65,1.2]]);
 mirror_pair(){crown(); for(i=[0:2]) let(y=-91+5.7*i,z=176.8+.22*i) sweep([[y,z,2.45,1.55,1.22],[y+.35,z-2,2.55,1.1,.95],[y+1.5,z-(i==0?5:3.4),2.25,.16,.16]],16);}
 // Nape crest, largest at the skull; paired scales on the sides of the neck.
 for(i=[0:3])let(y=-61+i*3.9,z=179-i*4.5)
 sweep([[y,z,0,3.3,2.35],[y+2,z+3,0,2.1,1.8],[y+5.6-i*.42,z+5.5-i*.45,0,.2,.2]],16);
 mirror_pair()for(i=[0:3]) let(y=-65+i*3.6,z=176-i*3.7,x=5.5-i*.38)
 sweep([[y-2,z+.5,x-.8,1.6,1.25],[y,z,x,1.95,1.3],[y+3,z-.8,x-.35,.25,.4]],16);
}
module head(){difference(){union(){
 plate([[-26,146],[-45,146],[-49,151],[-52,156],[-53,162],[-50,166],[-44,162],[-39,158],[-33,156],[-27,156],[-24,153],[-24,150]]);
 intersection(){skull();union(){translate([-160,100,-3])cube([170,160,6]);translate([-160,100,-30])cube([111,160,60]);}}
 }bore(-30,150,2);bore(-74,181.4,3);
 mirror_pair(){gem(-93,180.5,3.3,2.1,1.1,1.5,-12);}}
}
module blade(){
 // A raised midrib forms a diamond section, tapering all the way to the barb.
 p=variant==1?[[103,163],[103,156],[109,161],[118,166],[125,167.8],[118,171],[112,174],[106,181],[106,172],[101,170]]:[[96,169],[100,167],[103,160],[104,170],[102,177],[98,184],[94,190],[92,182],[86,177],[91,176],[94,173]];
 center=variant==1?[110,167.7]:[98,176];n=len(p);
 polyhedron(points=concat([for(v=p)[v[0],v[1],0]],[[center[0],center[1],3.8],[center[0],center[1],-3.8]]),faces=[for(j=[0:n-1])each [[j,n,(j+1)%n],[j,(j+1)%n,n+1]]],convexity=8);
}
module tail(){difference(){union(){
 plate([[20,141],[60,141],[66,141.6],[73,142],[78,144],[80,147],[77,151],[68,152],[59,152],[49,155],[38,156],[28,155],[21,153],[19.5,149]]);
 intersection(){union(){
 sweep(variant==1?[[53,147.6,0,5.3,3],[62,147,0,5.3,4],[72,147,0,5.4,4.7],[80,148.5,0,4.4,4],[86,151.5,0,3.7,3.5],[92,157,0,3.2,3],[98,163,0,2.75,2.55],[107,168,0,2.3,2.3]]:[[53,147.6,0,5.3,3],[62,147,0,5.3,4],[72,147,0,5.4,4.7],[80,147.5,0,4.3,4],[87,150,0,3.6,3.4],[92,155,0,3.1,2.9],[95,162,0,2.8,2.5],[96,173,0,2.25,2.35]]);
 blade();
 for(i=[0:4])let(y=44+i*9,z=[154,152,151,151,152][i],k=1-i*.105)
 sweep([[y,z,0,3.4*k,2.5*k],[y+1.3*k,z+3*k,0,2.6*k,2*k],[y+4.8*k,z+7*k,0,.19,.2]],18);
 mirror_pair()for(i=[0:3]) let(y=63+5.8*i,z=147+(i==3?1:0))
 sweep([[y-2,z+1,3.3,1.45,1],[y,z,4.15,1.65,1.15],[y+3,z-.6,3.6,.25,.3]],16);
 }union(){translate([10,90,-3])cube([140,140,6]);translate([56,90,-30])cube([100,140,60]);}}
 }bore(24,145,2);bore(72,147,3);}}
module model(){if(part=="head")head();else tail();}
if(view_mode=="projection") projection()model();else model();
