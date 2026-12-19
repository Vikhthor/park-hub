'use client'

import { useState } from 'react'
import { Send, AlertCircleIcon } from 'lucide-react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { Reservation } from '@/lib/types'
import { useSessionStorage } from '@/hooks/use-storage'
import { useAuth } from '@/components/auth-provider';
import request from '@/lib/requests'

interface FormState {
  name: string
  email: string
  review: string
}

export function ReviewRatingForm({ reservation }: { reservation: Reservation }) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rating, setRating] = useState<number>(0)
  const [reviewError, setReviewError] = useState("")
  const [ sessionUser, setSessionUser] = useSessionStorage("session-user", {})
  const [hoveredStar, setHoveredStar] = useState<number>(0)
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    review: '',
  })

  const { setShowLoginDialog } = useAuth()

  const showLogin = ()=>{
    setShowLoginDialog(true)
    setOpen(false)
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    // handle request
    const reqData = {
      rating: rating,
      comment: formData.review
    }
    request.post(`/v1/reservations/review/${reservation.id}`, reqData)
    .then((resp)=>{
      setOpen(false)
    }).catch((err)=>{
      setReviewError("Something went wrong")
      setIsSubmitting(false)
    })
    setOpen(false)
  }

  return (
    <div className="lg:sticky lg:top-8 lg:h-fit">
      {sessionUser.id? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline" size="sm" />}>
            Leave a review
          </DialogTrigger>
          <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave a review</DialogTitle>
            <DialogDescription>Rate your parking experience</DialogDescription>
          </DialogHeader>
              <div className="flex flex-col gap-2">
                <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Button
                      variant="ghost"
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      className="h-9 px-4 py-2 focus-visible:ring-ring cursor-pointer rounded-full !p-1 hover:bg-transparent focus:outline-hidden focus-visible:ring-2"
                      aria-pressed={rating === star}
                      aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
                    >
                      <Star className={cn('size-6', (hoveredStar || rating) >= star ? 'fill-foreground' : '')} />
                    </Button>
                  ))}
                </div>
              </div>

              {/* <div className="flex flex-col gap-2">
                <Label htmlFor="name">{parkData.nameLabel}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder={parkData.namePlaceholder}
                  required
                  aria-required="true"
                  className="h-9"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="email">{parkData.emailLabel}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder={parkData.emailPlaceholder}
                  required
                  aria-required="true"
                  className="h-9"
                />
              </div> */}

              <div className="flex flex-col gap-2">
                <Label htmlFor="review">Review</Label>
                <Textarea
                  id="review"
                  value={formData.review}
                  onChange={e => setFormData({ ...formData, review: e.target.value })}
                  required
                  aria-required="true"
                />
              </div>
              {reviewError && (
                <Alert variant="destructive" className="max-w-md my-4">
                    <AlertCircleIcon />
                    <AlertTitle>Request failed</AlertTitle>
                    <AlertDescription>
                        {reviewError || "Something went wrong"}
                    </AlertDescription>
                </Alert>
              )}
              <Button 
                className="h-9 px-4 py-2 w-full cursor-pointer" 
                disabled={isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? "Sending" : "Send"}
                {!isSubmitting && <Send className="size-4" />}
              </Button>
          </DialogContent>
        </Dialog>
      ):(
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger
            render={<Button variant="outline" size="sm">Leave a Review</Button>}
          />
          <AlertDialogContent className="sm:max-w-sm">
            <AlertDialogHeader className="sm:place-items-center sm:text-center">
              <AlertDialogTitle>Leave a review</AlertDialogTitle>
              <AlertDialogDescription>
                Login to rate your parking experience..
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="sm:justify-center">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={showLogin}>
                Login
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      
    </div>
  )
}
