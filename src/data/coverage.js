// References wired into the engine; partial does not imply full rules certification.
export const scriptedCardIds=['01001',...Array.from({length:16},(_,i)=>String(1104+i).padStart(5,'0')),...Array.from({length:10},(_,i)=>String(1159+i).padStart(5,'0'))];
