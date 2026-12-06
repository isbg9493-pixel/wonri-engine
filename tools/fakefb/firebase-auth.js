export const getAuth=()=>({});export const onAuthStateChanged=(a,cb)=>{setTimeout(()=>cb({uid:'U1'}),0);return()=>{}};export const signInAnonymously=async()=>({user:{uid:'U1'}});
