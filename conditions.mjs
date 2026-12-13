// Repeatable stress inputs, not hardware measurements.
export const conditions={
 baseline:['v1.3 baseline',0,0,0],
 workers:['Walking only',1,0,0],
 sensing:['Sensor errors only',0,1,0],
 brakes:['Brake lag only',0,0,180],
 combined:['Combined',1,1,180],
 severe:['Severe combined',2,2,350]
}
let selected='baseline'
export function useCondition(k){if(!conditions[k])throw Error(k);selected=k}
export function current(){return selected}
export function position(ms,walk){
 const phase=Math.max(0,ms-650)
 const step=(start,duration)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,start/duration)))
 const cycle=phase%8000
 const path=step(cycle,1800)-step(cycle-3800,1800)
 const second=step(cycle-350,1900)-step(cycle-4250,1900)
 return [-2+walk*.32*path,2.94-walk*.54*second]
}
