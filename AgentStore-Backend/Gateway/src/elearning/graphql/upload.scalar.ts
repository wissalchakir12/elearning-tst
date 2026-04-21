const uploadModule = require('graphql-upload/GraphQLUpload.js');

export const GraphQLUploadScalar = uploadModule.default ?? uploadModule;
