import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface FeedbackProps {
  userId: string;
  ghatId: number | null;
}

export default function Feedback({ userId, ghatId }: FeedbackProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();

  const { data: recentFeedback = [] } = useQuery({
    queryKey: ["/api/feedback/recent"],
  });

  const feedbackMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/feedback", data);
    },
    onSuccess: () => {
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["/api/feedback/recent"] });
      toast({
        title: "Feedback Submitted",
        description: "Thank you for sharing your experience!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = () => {
    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please provide a rating before submitting.",
        variant: "destructive",
      });
      return;
    }

    feedbackMutation.mutate({
      userId,
      ghatId,
      rating,
      comment,
      category: "general",
    });
  };

  const handleStarClick = (value: number) => {
    setRating(value);
  };

  return (
    <div className="glass-effect rounded-3xl p-6" data-testid="feedback-section">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <Star className="mr-3 text-sacred-gold" />
        Share Your Sacred Experience
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="mb-4">
            <label className="block text-blue-200 font-medium mb-2">Rate your experience</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleStarClick(value)}
                  className="transition-transform hover:scale-110"
                  data-testid={`star-rating-${value}`}
                >
                  <Star
                    className={`h-8 w-8 cursor-pointer ${
                      value <= rating 
                        ? 'text-sacred-gold fill-sacred-gold' 
                        : 'text-gray-400'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-blue-200 font-medium mb-2">Your feedback</label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="bg-white/10 border border-white/20 text-white placeholder-blue-300 focus:ring-sacred-turquoise resize-none"
              rows={4}
              placeholder="Share your spiritual journey experience..."
              data-testid="textarea-feedback"
            />
          </div>
          
          <Button
            onClick={handleSubmit}
            disabled={feedbackMutation.isPending}
            className="bg-gradient-to-r from-sacred-gold to-sacred-saffron hover:from-sacred-saffron hover:to-sacred-gold text-dark-slate font-medium transition-all duration-300 hover:scale-105"
            data-testid="button-submit-feedback"
          >
            <Send className="mr-2 h-4 w-4" />
            {feedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
        
        <div>
          <h3 className="text-white font-medium mb-4">Recent Reviews</h3>
          <div className="space-y-4 max-h-64 overflow-y-auto">
            {recentFeedback.length === 0 ? (
              <div className="text-blue-200 text-sm text-center py-8">
                No reviews yet. Be the first to share your experience!
              </div>
            ) : (
              recentFeedback.map((feedback: any, index: number) => (
                <div 
                  key={feedback.id} 
                  className="bg-white/10 rounded-xl p-4"
                  data-testid={`review-card-${index}`}
                >
                  <div className="flex items-center mb-2">
                    <div className="flex text-sacred-gold mr-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < feedback.rating ? 'fill-current' : 'text-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-blue-200 text-sm" data-testid={`review-author-${index}`}>
                      {feedback.isAnonymous ? 'Anonymous' : `User ${feedback.userId.slice(-4)}`}
                    </span>
                  </div>
                  {feedback.comment && (
                    <p className="text-white text-sm" data-testid={`review-comment-${index}`}>
                      "{feedback.comment}"
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
