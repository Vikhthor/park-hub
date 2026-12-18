"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  CheckIcon,
  CreditCardIcon,
  InfoIcon,
  MailIcon,
  RefreshCwIcon,
  CircleAlertIcon,
  XIcon,
  EyeIcon,
  EyeOffIcon
} from "lucide-react"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldError
} from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator
} from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTrigger,
} from "@/components/reui/stepper"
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
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { PhoneInput } from "@/components/reui/phone-input"
import request from "@/lib/requests"
import { RefObject, useId, useMemo, useState, useRef } from "react"
import { useSessionStorage } from "@/hooks/use-storage"
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from "@/components/auth-provider"

export function SignUpStepperDialog({ 
    open,
    onClose = ()=>{}
}:{
    open: boolean
    onClose?: Function
}) {
  const id = useId()
  const [ isLoading, setIsLoading ] = useState(false)
  const [signupError, setSignupError] = useState("")
//   const [ sessionUser, setSessionUser ] = useSessionStorage("session-user", {})
  const [formData, setFormData] = useState({} as Record<string, any>)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const [currentStep, setCurrentStep] = useState({
    name: "Profile", 
    title: "User Profile", 
    description: "Enter your profile details below to create your account", 
    position: 0
  })
  const [allowNextStep, setAllowNextStep] = useState(false)
  const [ otpData, setOTPData ] = useSessionStorage("otp-data", {})
  const [invalidOTP, setInvalidOTP] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const otpRef: RefObject<HTMLInputElement | null> = useRef(null)
  const router = useRouter()
  const searchParams = useSearchParams();
  const { setShowLoginDialog, setShowSignupDialog, setSessionUser } = useAuth()

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const addressRef: RefObject<HTMLInputElement | null> = useRef(null);

  const toggleVisibility = () => setIsVisible((prevState) => !prevState)

  const  requestOTP = async ()=>{
    setIsLoading(true)
    request.get('/v1/users/otp', {
        email: formData.email,
    }).then((resp)=>{
        setOTPData({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone_number,
            password: password,
            tmp_id: resp.tmp_id
        })
        setIsLoading(false)
        // router.push('/auth/otp')
    }).catch((err)=>{
        setSignupError("Error with signup")
        setIsLoading(false)
    })
  }

  const  handleSignUp = async (otp: string = otpRef.current?.value || "")=>{
    if(!otp){
        return
    }
    if(otp.length != 6) return
    setIsLoading(true)
    request.post('/v1/users/signup', {
        ...otpData,
        otp: otp
    }).then((resp)=>{
        setIsVerified(true)
        setIsLoading(false)
        setSessionUser(resp.user)
        window.location.reload();
        onClose()
    }).catch((err)=>{
        setIsLoading(false)
        setInvalidOTP(true)
    })
  }

  const checkStrength = (pass: string) => {
    const requirements = [
      { regex: /.{8,}/, text: "At least 8 characters" },
      { regex: /[0-9]/, text: "At least 1 number" },
      { regex: /[a-z]/, text: "At least 1 lowercase letter" },
      { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
      {
        regex: /[!@#$%^&*(),.?":{}|<>]/,
        text: "At least 1 special character",
      },
    ]
    return requirements.map((req) => ({
      met: req.regex.test(pass),
      text: req.text,
    }))
  }

  const strength = checkStrength(password)

  const strengthScore = useMemo(() => {
    return strength.filter((req) => req.met).length
  }, [strength])

  const getStrengthColor = (score: number) => {
    if (score === 0) return "bg-border"
    if (score <= 1) return "bg-red-500"
    if (score <= 2) return "bg-orange-500"
    if (score <= 3) return "bg-amber-500"
    if (score <= 4) return "bg-green-500"
    return "bg-emerald-500"
  }

  const getStrengthText = (score: number) => {
    if (score === 0) return "Enter a password"
    if (score <= 2) return "Weak security"
    if (score <= 4) return "Medium security"
    return "Strong security"
  }

  const steps = [
    {name: "Profile", title: "User Profile", description: "Enter your profile details below to create your account", position: 0}, 
    {name: "Authentication", title: "User Authentication", description: "Enter your login password below", position: 1}, 
    {name:"OTP", title: "Enter OTP", description: "Enter OTP sent via email", position: 2}
]

  const updateFormData = (key: string, value: string)=>{
    setFormData((currentData)=>{
        currentData[key] = value
        return currentData
    })
    if(key === "confirm_password"){
        setConfirmPassword(value)
    }
    checkValidInput()
  }

  const checkValidInput = ()=>{
    const stepRequiredFields: Record<number, RefObject<HTMLInputElement | null>[]> = {
        0: [firstNameRef, lastNameRef, emailRef],
        1: [confirmPasswordRef],
        2: [addressRef]
    }
    const currentRequiredFields = stepRequiredFields[currentStep.position]
    let shouldAllowNextStep = true
    currentRequiredFields?.map((ref)=>{
        if(!ref?.current?.value){
            shouldAllowNextStep = false
        }
        if(currentStep.position === 0 && !formData["phone_number"]){
            shouldAllowNextStep = false
        }
        if(currentStep.position === 1){
            if(strengthScore < 5){
                shouldAllowNextStep = false
            }
            if(ref == confirmPasswordRef && password != ref?.current?.value){
                shouldAllowNextStep = false
            }
        }
    })
    setAllowNextStep(shouldAllowNextStep)
  }

  const showNextStep = ()=>{
    if(currentStep.position === 1){
        requestOTP()
    }
    setCurrentStep(steps[currentStep.position + 1])
    setAllowNextStep(false)
  }

  const handleLogin = ()=>{
    setShowSignupDialog(false)
    setShowLoginDialog(true)
  }

  return (
    <Dialog open={open} onOpenChange={setShowSignupDialog}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Create your account</DialogTitle>
                <DialogDescription>
                    Already have an account?<Button className="text-muted-background" variant="link" onClick={handleLogin}>Sign in</Button>
                </DialogDescription>
            </DialogHeader>
            <Stepper
                value={currentStep.position + 1}
                onValueChange={(pos)=>setCurrentStep(steps[pos])}
                className="w-full max-w-md space-y-8"
            >
                <StepperNav>
                    {steps.map((step, idx) => (
                    <StepperItem key={step.name} step={idx+1}>
                        <StepperTrigger>
                        <StepperIndicator className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=completed]:bg-green-500 data-[state=completed]:text-white data-[state=inactive]:text-gray-500">
                            {idx+1}
                        </StepperIndicator>
                        </StepperTrigger>
                        {steps.length > (idx+1) && (
                        <StepperSeparator className="group-data-[state=completed]/step:bg-green-500" />
                        )}
                    </StepperItem>
                    ))}
                </StepperNav>
                
                <StepperPanel className="text-sm">
                    <StepperContent
                        className="w-full items-center justify-center"
                        key={"Profile"}
                        value={1}
                    >
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>User Details</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>
                            <FieldGroup>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="first-name">
                                        First Name <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <Input
                                        id="first-name"
                                        ref={firstNameRef}
                                        placeholder="John"
                                        onChange={(e)=>{updateFormData('first_name', e.target.value)}}
                                        required
                                        />
                                    </Field>
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="last-name">
                                        Last Name <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <Input
                                        id="last-name"
                                        ref={lastNameRef}
                                        placeholder="Doe"
                                        onChange={(e)=>{updateFormData('last_name', e.target.value)}}
                                        required
                                        />
                                    </Field>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="email">
                                        Email <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <InputGroup>
                                            <InputGroupInput 
                                                type="email" 
                                                ref={emailRef}
                                                placeholder="Enter your email" 
                                                onChange={(e)=>{updateFormData('email', e.target.value)}}
                                                required
                                            />
                                            <InputGroupAddon>
                                                <MailIcon />
                                            </InputGroupAddon>
                                        </InputGroup>
                                    </Field>
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="phone">
                                        Phone Number <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <PhoneInput 
                                            value="+234" 
                                            placeholder="Enter phone number" 
                                            onChange={(value)=>{updateFormData('phone_number', value)}}
                                        />
                                    </Field>
                                </div>
                            </FieldGroup>
                        </FieldGroup>
                    </StepperContent>
                    <StepperContent
                        className="w-full items-center justify-center"
                        key={"Authentication"}
                        value={2}
                    >
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>User Password</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>
                            <FieldGroup>
                                <Field className="max-w-md">
                                    <FieldLabel htmlFor="inline-end-input">Password <span className="text-destructive">*</span></FieldLabel>
                                    <div className="relative">
                                        <Input
                                            aria-describedby={`${id}-description`}
                                            className="pe-9"
                                            id={id}
                                            ref={passwordRef}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Create a strong password"
                                            type={isVisible ? "text" : "password"}
                                            value={password}
                                        />
                                        <button
                                            aria-controls="password"
                                            aria-label={isVisible ? "Hide password" : "Show password"}
                                            aria-pressed={isVisible}
                                            className="text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                            onClick={toggleVisibility}
                                            type="button"
                                        >
                                            {isVisible ? (
                                            <EyeOffIcon  className="size-3.5" aria-hidden="true" />
                                            ) : (
                                            <EyeIcon  className="size-3.5" aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                </Field>
                                {/* Segmented Progress Bar */}
                                <div
                                        aria-label="Password strength"
                                        aria-valuemax={5}
                                        aria-valuemin={0}
                                        aria-valuenow={strengthScore}
                                        className="mt-3 mb-4 flex gap-1"
                                        role="progressbar"
                                    >
                                        {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                                            i < strengthScore ? getStrengthColor(strengthScore) : "bg-border"
                                            }`}
                                        />
                                        ))}
                                </div>

                                <div className="mb-3 flex items-center justify-between">
                                    <p
                                    className="text-foreground text-sm font-medium"
                                    id={`${id}-description`}
                                    >
                                    {getStrengthText(strengthScore)}
                                    </p>
                                    <span className="text-muted-foreground text-xs">
                                    {strengthScore}/5 requirements met
                                    </span>
                                </div>

                                <ul aria-label="Password requirements" className="space-y-1.5">
                                    {strength.map((req) => (
                                    <li className="flex items-center gap-1" key={req.text}>
                                        {req.met ? (
                                        <CheckIcon  className="size-3.5 text-emerald-500" aria-hidden="true" />
                                        ) : (
                                        <XIcon  className="text-muted-foreground/60 size-3.5" aria-hidden="true" />
                                        )}
                                        <span
                                        className={`text-xs transition-colors ${req.met ? "text-emerald-600" : "text-muted-foreground"}`}
                                        >
                                        {req.text}
                                        <span className="sr-only">
                                            {req.met ? " - Requirement met" : " - Requirement not met"}
                                        </span>
                                        </span>
                                    </li>
                                    ))}
                                </ul>

                                <Field className="max-w-md">
                                    <FieldLabel htmlFor="inline-end-input">Confirm Password <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup>
                                        <InputGroupInput
                                            id="inline-end-input"
                                            type={isVisible ? "text" : "password"}
                                            placeholder="Confirm password"
                                            aria-invalid={password !== confirmPassword}
                                            ref={confirmPasswordRef}
                                            onChange={(e)=>{updateFormData('confirm_password', e.target.value)}}
                                        />
                                        <button
                                            aria-controls="password"
                                            aria-label={isVisible ? "Hide password" : "Show password"}
                                            aria-pressed={isVisible}
                                            className="text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                            onClick={toggleVisibility}
                                            type="button"
                                        >
                                            {isVisible ? (
                                            <EyeOffIcon  className="size-3.5" aria-hidden="true" />
                                            ) : (
                                            <EyeIcon  className="size-3.5" aria-hidden="true" />
                                            )}
                                        </button>
                                    </InputGroup>
                                    <FieldDescription>Re-enter the password.</FieldDescription>
                                </Field>
                            </FieldGroup>
                        </FieldGroup>
                    </StepperContent>
                    <StepperContent
                        className="w-full items-center justify-center"
                        key={"OTP"}
                        value={3}
                    >
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>OTP Verification</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>

                            <FieldGroup>
                                <Field>
                                    <div className="flex items-center justify-between">
                                        <FieldLabel htmlFor="otp-verification">
                                        Verification code
                                        </FieldLabel>
                                        <Button variant="outline" size="xs">
                                        <RefreshCwIcon />
                                        Resend Code
                                        </Button>
                                    </div>
                                    <InputOTP maxLength={6} id="otp-verification" ref={otpRef} required onChange={(value) => handleSignUp(value)}>
                                        <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                                        <InputOTPSlot index={0} aria-invalid={invalidOTP}/>
                                        <InputOTPSlot index={1} aria-invalid={invalidOTP}/>
                                        <InputOTPSlot index={2} aria-invalid={invalidOTP}/>
                                        </InputOTPGroup>
                                        <InputOTPSeparator className="mx-2" />
                                        <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                                        <InputOTPSlot index={3} aria-invalid={invalidOTP}/>
                                        <InputOTPSlot index={4} aria-invalid={invalidOTP}/>
                                        <InputOTPSlot index={5} aria-invalid={invalidOTP}/>
                                        </InputOTPGroup>
                                    </InputOTP>
                                    {/* <FieldDescription>
                                        <a href="#">I no longer have access to this email address.</a>
                                    </FieldDescription> */}
                                    <FieldDescription>
                                        Having trouble creating an account?{" "}
                                        <a
                                        href="#"
                                        className="underline underline-offset-4 transition-colors hover:text-primary"
                                        >
                                        Contact support
                                        </a>
                                    </FieldDescription>
                                    {invalidOTP && (
                                        <FieldError>Invalid OTP.</FieldError>
                                    )}
                                    {isVerified && (
                                        <FieldDescription className="text-success">
                                            Signup Successful.
                                        </FieldDescription>
                                    )}
                                </Field>
                            </FieldGroup>
                            <Field orientation="horizontal" className="text-center">
                                <Button 
                                    type="submit" 
                                    disabled={!isVerified}
                                    onClick={(e)=>{setShowSignupDialog(false)}}
                                >
                                    {isLoading && (<Spinner data-icon="inline-start" />)}
                                    Continue
                                </Button>
                                <Button variant="outline" type="button">
                                Cancel
                                </Button>
                            </Field>
                        </FieldGroup>

                        <FieldDescription className="p-6 text-center">
                            By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                            and <a href="#">Privacy Policy</a>.
                        </FieldDescription>
                    </StepperContent>
                </StepperPanel>
                <div>
                    {signupError && (
                        <Alert variant="destructive">
                            <CircleAlertIcon />
                            <AlertTitle>Error! Something went wrong</AlertTitle>
                            <AlertDescription>
                                Please try again. If the problem persists, contact support.
                            </AlertDescription>
                        </Alert>
                    )}
                </div>
            </Stepper>
            <DialogFooter className="flex-col gap-2">
                <Button
                    variant="outline"
                    onClick={() => setCurrentStep(steps[currentStep.position - 1])}
                    disabled={currentStep.position === 0}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    onClick={showNextStep}
                    disabled={currentStep.position === steps.length || !allowNextStep}
                >
                    Next
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  )
}
