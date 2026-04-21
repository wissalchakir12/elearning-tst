FROM nginx:alpine

# Copy SSL certificates (will be mounted as volume)
RUN mkdir -p /etc/letsencrypt/live/talentperformer.com

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY conf.d/talentperformer.conf /etc/nginx/conf.d/default.conf

# Create log directory
RUN mkdir -p /var/log/nginx

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
