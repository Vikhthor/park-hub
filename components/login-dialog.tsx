"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSessionStorage } from "@/hooks/use-storage"
import { toast } from "./toast"
import request from "@/lib/requests"
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useRef, ReactElement, useEffect } from "react"
import { AlertCircleIcon, CircleCheckIcon } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/components/auth-provider"

interface ResourcePermissions {
    "read": boolean,
    "write": boolean,
    "create": boolean,
    "delete": boolean
}

export default function LoginDialog({ 
    open,
    onClose = ()=>{}
}:{
    open: boolean
    onClose?: Function
}) {
  const [ isLoading, setIsLoading ] = useState(false)
  const [ authToken, setAuthToken ] = useSessionStorage("auth-token", "")
  // const [ sessionUser, setSessionUser ] = useSessionStorage("session-user", {})
  const [ userOrganizations, setUserOrganizations ] = useSessionStorage("user-organizations", [])
  const [ organizationData, setOrganizationData ] = useSessionStorage("organization-data", {})
  const [invalidInput, setInvalidInput] = useState(false)
  const [loginError, setLoginError] = useState("")
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const { setShowLoginDialog, setShowSignupDialog, setShowPasswordResetDialog, setSessionUser } = useAuth()

  const redirectSource = searchParams.get("source")
  let showSignupSuccess = false
  if(redirectSource === "signup"){
    showSignupSuccess = true
  }

  const getRedirectURL = (userPerm: Record<string, ResourcePermissions>)=>{
    let redirectURL = '/dashboard'
    if(userPerm){
      const resources = Object.keys(userPerm)
      const allowedResources = new Set(resources.filter((res)=>{
        return userPerm[res]?.read
      }))
      const operatorResources = ["Work Order","Facility","Service Request"]
      if(!operatorResources.every(item => allowedResources.has(item))){
        redirectURL = '/hr/attendance'
      }
    }
    return redirectURL
  }
  
  const  handleLogin = async ()=>{
    setIsLoading(true)
    const params = new URLSearchParams();
    params.append("username", emailRef.current?.value || "");
    params.append("password", passwordRef.current?.value || "");
    const headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    request.post('/v1/users/token', params, headers).then((resp)=>{
        if (resp && resp.access_token) {
            setAuthToken(resp.access_token)
            setSessionUser(resp.user)
            window.location.reload();
            onClose()
        } else {
            setInvalidInput(true)
            setIsLoading(false)
        }
    }).catch((err)=>{
      setLoginError("Something went wrong")
      setIsLoading(false)
    })
    // TODO: Fetch and store user permissions in LocalStorage
  }

  const handleSignup = ()=>{
    setShowLoginDialog(false)
    setShowSignupDialog(true)
  }

  const handlePasswordReset = ()=>{
    setShowLoginDialog(false)
    setShowPasswordResetDialog(true)
  }

  useEffect(()=>{
    if(showSignupSuccess){
    toast.success(
        "Signup Successful", {
            description: "Account creation successful. Please login",
            duration: Infinity,
            closeButton: true,
        }
    )
    }
  }, [])

//   useEffect(()=>{
//     if(authToken && organizationData.id){
//         const redirectURL = getRedirectURL(sessionUser.user_permissions)
//         router.push(redirectURL)
//     }
//   }, [authToken])

  return (
    <div>
      
      <Dialog open={open} onOpenChange={setShowLoginDialog}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Login to your account</DialogTitle>
                <DialogDescription>
                    Don&apos;t have an account?<Button className="text-muted-background" variant="link" onClick={handleSignup}>Sign up</Button>
                </DialogDescription>
            </DialogHeader>
            {showSignupSuccess && (
                <Alert variant="success" className="w-full max-w-sm my-8">
                <CircleCheckIcon />
                <AlertTitle>Signup Successful</AlertTitle>
                <AlertDescription>
                    Account created successfully. You can continue with login.
                </AlertDescription>
            </Alert>
            )}
            <form>
                <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    ref={emailRef}
                    aria-invalid={invalidInput}
                    required
                    />
                </div>
                <div className="grid gap-2">
                    <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                    <Button
                        variant="link"
                        onClick={handlePasswordReset}
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                    >
                        Forgot your password?
                    </Button>
                    </div>
                    <Input id="password" type="password" required ref={passwordRef} aria-invalid={invalidInput} />
                </div>
                </div>
            </form>
            {(invalidInput || loginError) && (
                <Alert variant="destructive" className="max-w-md my-4">
                    <AlertCircleIcon />
                    <AlertTitle>Login failed</AlertTitle>
                    <AlertDescription>
                        {loginError || "Invalid Email or Password"}
                    </AlertDescription>
                </Alert>
            )}
            <Field>
                <Button type="submit" className="w-full" onClick={handleLogin} disabled={isLoading}>
                    {isLoading && (<Spinner data-icon="inline-start" />)}
                    Login
                </Button>
            </Field>
            <FieldSeparator>Or</FieldSeparator>
            <Field>
            <Button variant="outline">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path
                    d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                    fill="currentColor"
                />
                </svg>
                Continue with Google
            </Button>
            </Field>
            {/* <FieldDescription className="text-center">
                Don&apos;t have an account?{" "}
                <a href="#" className="underline underline-offset-4">
                Sign up
                </a>
            </FieldDescription> */}
            <FieldDescription className="px-6 text-center">
                By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                and <a href="#">Privacy Policy</a>.
            </FieldDescription>
        </DialogContent>
        
      </Dialog>
    </div>
  )
}
