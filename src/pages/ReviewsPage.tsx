import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Star } from 'lucide-react';

export default function ReviewsPage() {
  const { user } = useAuth();
  const { reviews, jobs, getProfile } = useData();

  if (!user) return null;

  const myReviews = reviews.filter(r => r.reviewedUserId === user.id);
  const givenReviews = reviews.filter(r => r.reviewerId === user.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Review & Rating</h1>

      {(user.role === 'penjoki' || myReviews.length > 0) && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          {user.role === 'penjoki' && (
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl font-bold text-gray-800">
                {myReviews.length > 0 ? (myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length).toFixed(1) : '0.0'}
              </div>
              <div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star key={i} size={20} className={i <= Math.round((myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length) || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-1">{myReviews.length} review diterima</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {myReviews.map(r => {
              const reviewer = getProfile(r.reviewerId);
              const job = jobs.find(j => j.id === r.jobId);
              return (
                <div key={r.id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <img src={reviewer?.avatar} alt="" className="w-8 h-8 rounded-full" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{reviewer?.fullName}</p>
                      <p className="text-xs text-gray-500">{job?.title}</p>
                    </div>
                    <div className="ml-auto flex gap-0.5">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star key={i} size={14} className={i <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(r.createdAt).toLocaleDateString('id-ID')}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {givenReviews.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-md font-bold text-gray-800 mb-4">Review yang Anda Berikan</h3>
          <div className="space-y-4">
            {givenReviews.map(r => {
              const reviewed = getProfile(r.reviewedUserId);
              const job = jobs.find(j => j.id === r.jobId);
              return (
                <div key={r.id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <img src={reviewed?.avatar} alt="" className="w-8 h-8 rounded-full" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{reviewed?.fullName}</p>
                      <p className="text-xs text-gray-500">{job?.title}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
