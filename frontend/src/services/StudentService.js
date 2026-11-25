// hello

const token = getToken();


const hello = async () =>{
    try{
    const resp=await fetch("http://localhost:8080/student/hello",{
        method:"GET",
        headers:{
         "Authorization": `Bearer ${token}`,
         "Content-Type":"application.json"
        }
    })
    const data=resp.text();
    console.log(data)
    }
    catch(error){
        console.log(error.message)
    }
}
export default hello;