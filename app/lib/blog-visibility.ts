export const publishBlog = false

export const canViewBlog = publishBlog || process.env.NODE_ENV === 'development'
