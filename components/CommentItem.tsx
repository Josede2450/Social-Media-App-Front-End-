"use client";

export function CommentItem({ comment }) {
  return (
    <div className="flex gap-3 py-3 border-t border-gray-100">
      {/* Avatar */}
      <img
        src={comment.userAvatar}
        className="w-8 h-8 rounded-full object-cover"
      />

      {/* Content */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-800">
          {comment.username}
        </p>

        <p className="text-sm text-gray-700 mt-1 leading-relaxed">
          {comment.content}
        </p>

        {/* Actions */}
        <div className="flex gap-4 mt-2 text-xs text-gray-500">
          <span>Likes {comment.likes}</span>
          <span>Comments {comment.replies}</span>
        </div>
      </div>
    </div>
  );
}
