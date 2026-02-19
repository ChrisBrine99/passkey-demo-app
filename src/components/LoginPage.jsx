import { useState } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";

export const LoginPage = () => {
    const SERVER_URL        = "http://localhost:8080";
    const [email, setEmail] = useState("");

    const onSubmit = (event) => {
        event.preventDefault();
    }

    async function onSignup(){
        // Get challenge from the server
        const initResponse  = await fetch(`${SERVER_URL}/register?email=${email}`, { credentials : "include" });
        const options       = await initResponse.json();
        if (!initResponse.ok){
            console.log(options.error);
            return;
        }

        // Creating the passkey
        const regJSON = await startRegistration({ optionsJSON : options });

        // Saving passkey into the database
        const verifyResponse = await fetch(`${SERVER_URL}/register`, { 
            credentials : "include",
            method      : "POST",
            headers     : {
                "Content-Type" : "application/json"
            },
            body        : JSON.stringify(regJSON),
        });

        const verifyData = await verifyResponse.json();
        if (!verifyResponse.ok){
            console.log(verifyData.error);
            return;
        }

        // Checking that the data was verified
        if (verifyData.verified){
            console.log(`Successfully registered ${email}`);
            return;
        }
        console.log(`Failed to register ${email}`);
    }

    async function onLogin(){
        // Get challenge from the server
        const initResponse  = await fetch(`${SERVER_URL}/authenticate?email=${email}`, { credentials : "include" });
        const options       = await initResponse.json();
        if (!initResponse.ok){
            console.log(options.error);
            return;
        }

        // Get the passkey
        const authJSON = await startAuthentication({ optionsJSON : options });

        // Verify passkey from database
        const verifyResponse = await fetch(`${SERVER_URL}/authenticate`, { 
            credentials : "include",
            method      : "POST",
            headers     : {
                "Content-Type" : "application/json"
            },
            body        : JSON.stringify(authJSON),
        });

        const verifyData = await verifyResponse.json();
        if (!verifyResponse.ok){
            console.log(verifyData.error);
            return;
        }

        // Checking that the data was verified
        if (verifyData.verified){
            console.log(`Successfully logged in ${email}`);
            return;
        }
        console.log(`Failed to login with ${email}`);
    }

    return (
        <div>
            <h1>Epic Passkey Tester</h1>
            <form onSubmit={onSubmit}>
                <input id='email' defaultValue={"enter email here"} onChange={() => setEmail(document.getElementById('email').value)}/>
                <br/>
                <button onClick={onSignup}>Sign Up</button>
                <button onClick={onLogin}>Login</button>
            </form>
        </div>
    )
}