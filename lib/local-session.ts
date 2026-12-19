import { Snapshot, answer, initial, type Picture } from "./first-pack";

// First steps is a separate local pilot data set. It never consumes a legacy
// profile by name. One transaction writes an answer and its resume position.
export function localSession(slot:Picture, input?:{expected:number;choice:string;day:string}):Promise<Snapshot> {
  return new Promise((resolve,reject)=>{
    const open = indexedDB.open("moye-first-steps",1);
    let blocked=false;
    open.onblocked=()=>{ blocked=true; reject(Error("Close the other tab and try again.")); };
    open.onerror=()=>reject(open.error);
    open.onupgradeneeded=()=>{
      open.result.createObjectStore("progress");
      open.result.createObjectStore("recent");
    };
    open.onsuccess=()=>{
      const db=open.result;
      if (blocked) { db.close(); return; }
      db.onversionchange=()=>db.close();
      let value:Snapshot;
      let reason:unknown;
      try {
        const tx=db.transaction(["progress","recent"],input?"readwrite":"readonly");
        tx.oncomplete=()=>{db.close();resolve(value);};
        tx.onabort=()=>{db.close();reject(reason ?? tx.error ?? Error("Save interrupted"));};
        const store=tx.objectStore("progress");
        const read=store.get(slot);
        read.onsuccess=()=>{
          try {
            value=read.result===undefined ? initial(slot) : Snapshot.parse(read.result);
            if (value.slot!==slot) throw Error("Wrong profile");
            if (!input) return;
            if (value.sequence!==input.expected) throw Error("Progress changed in another tab. Reopen this picture.");
            const previous=value;
            value=answer(previous,input.choice,input.day);
            store.put(value,slot);
            // Bounded history for this demonstration only. No outbox and no cloud copy.
            tx.objectStore("recent").put({v:value.version,sequence:value.sequence,day:input.day,
              item:previous.index,choice:input.choice,assisted:previous.needsHelp,correct:!value.needsHelp},
              [slot,value.sequence%256]);
          } catch (error) {reason=error;tx.abort();}
        };
      } catch (error) {db.close();reject(error);}
    };
  });
}
