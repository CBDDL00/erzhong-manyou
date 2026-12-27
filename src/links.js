import map from '../data/map.json'

// Walk along the convex edge from the observatory to the northern end.
// Insert vertices where the second bridge meets the curved wall.
const arc=map.buildings.find(b=>b.id==='J1').footprint
function split(i,z){
 const [x0,z0]=arc[i],[x1,z1]=arc[i+1]
 return [x0+(z-z0)*(x1-x0)/(z1-z0),z]
}
const south=split(15,148.15),north=split(16,142.98)
export const outer=[...arc.slice(13,16),south,arc[16],north,...arc.slice(17)]
export const links=[
 {name:'博学楼 1 号连廊',to:'J2',pts:map.buildings.find(b=>b.id==='X2').footprint},
 {name:'博学楼 2 号连廊',to:'J3',pts:[[245.94,145.54],[241.53,144.1],north,arc[16],south,[240.47,149.3],[245.35,150.73]]}
]
export const atMouth=i=>outer[i][1]<=south[1]&&outer[i][1]>north[1]||outer[i][1]<=125.17&&outer[i][1]>120.7
function normal(a,b){
 const x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z)
 return [z/len,-x/len]
}
// Adjacent spans share their miter points. This also makes the collision
// boundary, the paving and the map agree through the tight turns.
export const inner=outer.map(([x,z],i)=>{
 const a=normal(outer[Math.max(0,i-1)],outer[Math.max(1,i)])
 const b=normal(outer[Math.min(i,outer.length-2)],outer[Math.min(i+1,outer.length-1)])
 const scale=2.72/(1+a[0]*b[0]+a[1]*b[1])
 return [x+scale*(a[0]+b[0]),z+scale*(a[1]+b[1])]
})
export const corridor=[...outer,...inner.slice().reverse()]
export const core=[...arc.slice(0,13),...inner]
// The garage, the lab corridor and the open ground floors share one grade. The street
// classrooms stand over the garage, level with the wings' second floor.
// The fifth entry is the long wing's own top storey, above the gallery roof.
export const streetRise=2.32,verandaHeight=.725,storey=3.9
export const floors=Array.from({length:5},(_,i)=>streetRise+verandaHeight+i*storey)
export const wingOffset=long=>(long?verandaHeight:floors[0]-storey)-.063
export const galleryLevel=y=>floors.findIndex(h=>y>=h-.35&&y<h+1.8)
export const centerline=outer.map(([x,z],i)=>[(x+inner[i][0])/2,(z+inner[i][1])/2])
