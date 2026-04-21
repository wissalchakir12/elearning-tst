/** Central GraphQL documents (names match Nest code-first resolvers). */

export const GQL_ME = /* GraphQL */ `
  query Me {
    me
  }
`;

export const GQL_LOGOUT = /* GraphQL */ `
  mutation Logout {
    logout
  }
`;

export const GQL_LOGIN = /* GraphQL */ `
  mutation Login($email: String!, $password: String!, $rememberMe: Boolean) {
    login(email: $email, password: $password, rememberMe: $rememberMe)
  }
`;

export const GQL_MY_PROFILE = /* GraphQL */ `
  query MyProfile {
    myProfile
  }
`;

export const GQL_UPDATE_MY_PROFILE = /* GraphQL */ `
  mutation UpdateMyProfile($fullName: String) {
    updateMyProfile(fullName: $fullName)
  }
`;

export const GQL_UPLOAD_MY_AVATAR = /* GraphQL */ `
  mutation UploadMyAvatar($file: Upload!) {
    uploadMyAvatar(file: $file)
  }
`;

export const GQL_LOGOUT_EVERYWHERE = /* GraphQL */ `
  mutation LogoutEverywhere {
    logoutEverywhere
  }
`;

export const GQL_CHANGE_MY_PASSWORD = /* GraphQL */ `
  mutation ChangeMyPassword($currentPassword: String!, $newPassword: String!) {
    changeMyPassword(currentPassword: $currentPassword, newPassword: $newPassword)
  }
`;

export const GQL_COURSES = /* GraphQL */ `
  query Courses($q: String, $subject: String, $newOnly: String, $sort: String) {
    courses(q: $q, subject: $subject, newOnly: $newOnly, sort: $sort)
  }
`;

export const GQL_COURSE = /* GraphQL */ `
  query Course($id: String!) {
    course(id: $id)
  }
`;

export const GQL_COURSE_MODULES = /* GraphQL */ `
  query CourseModules($courseId: String!) {
    courseModules(courseId: $courseId)
  }
`;

export const GQL_MY_DASHBOARD = /* GraphQL */ `
  query MyDashboard {
    myDashboard
  }
`;

export const GQL_MY_RECOMMENDATIONS = /* GraphQL */ `
  query MyRecommendations {
    myRecommendations
  }
`;

export const GQL_MY_COURSE_BOOKMARKS = /* GraphQL */ `
  query MyCourseBookmarks {
    myCourseBookmarks
  }
`;

export const GQL_BOOKMARK_COURSE = /* GraphQL */ `
  mutation BookmarkCourse($courseId: String!) {
    bookmarkCourse(courseId: $courseId)
  }
`;

export const GQL_UNBOOKMARK_COURSE = /* GraphQL */ `
  mutation UnbookmarkCourse($courseId: String!) {
    unbookmarkCourse(courseId: $courseId)
  }
`;

export const GQL_COURSE_IMAGE_URL = /* GraphQL */ `
  query CourseImageUrl($courseId: String!) {
    courseImageUrl(courseId: $courseId)
  }
`;

export const GQL_COURSE_PROGRESS = /* GraphQL */ `
  query CourseProgress($courseId: String!) {
    courseProgress(courseId: $courseId)
  }
`;

export const GQL_COURSE_ACCESS_STATUS = /* GraphQL */ `
  query CourseAccessStatus($courseId: String!) {
    courseAccessStatus(courseId: $courseId)
  }
`;

export const GQL_CONTINUE_LEARNING = /* GraphQL */ `
  query ContinueLearning($courseId: String!) {
    continueLearning(courseId: $courseId)
  }
`;

export const GQL_COURSE_CERT_LINK = /* GraphQL */ `
  query CourseCertificateLink($courseId: String!) {
    courseCertificateLink(courseId: $courseId)
  }
`;

export const GQL_COURSE_CERT = /* GraphQL */ `
  query CourseCertificate($courseId: String!) {
    courseCertificate(courseId: $courseId)
  }
`;

export const GQL_LESSON = /* GraphQL */ `
  query Lesson($id: String!) {
    lesson(id: $id)
  }
`;

export const GQL_LESSON_PDF_PRESIGN = /* GraphQL */ `
  query LessonPdfPresignedUrl(
    $lessonId: String!
    $documentId: String!
    $download: String
  ) {
    lessonPdfPresignedUrl(
      lessonId: $lessonId
      documentId: $documentId
      download: $download
    )
  }
`;

export const GQL_MARK_LESSON_PDF_READ = /* GraphQL */ `
  mutation MarkLessonPdfRead($lessonId: String!, $documentId: String!) {
    markLessonPdfRead(lessonId: $lessonId, documentId: $documentId)
  }
`;

export const GQL_SAVE_PROGRESS = /* GraphQL */ `
  mutation SaveProgress(
    $lessonId: String!
    $progressPercent: Float!
    $lastPosition: Float!
    $userId: String
  ) {
    saveProgress(
      lessonId: $lessonId
      progressPercent: $progressPercent
      lastPosition: $lastPosition
      userId: $userId
    )
  }
`;

export const GQL_SYNC_LESSON_PROGRESS = /* GraphQL */ `
  mutation SyncLessonProgress($lessonId: String!, $userId: String) {
    syncLessonProgress(lessonId: $lessonId, userId: $userId)
  }
`;

export const GQL_PROGRESS_FOR_LESSON = /* GraphQL */ `
  query ProgressForLesson($lessonId: String!, $userId: String) {
    progressForLesson(lessonId: $lessonId, userId: $userId)
  }
`;

export const GQL_QUIZ = /* GraphQL */ `
  query Quiz($lessonId: String!) {
    quiz(lessonId: $lessonId)
  }
`;

export const GQL_START_QUIZ = /* GraphQL */ `
  mutation StartQuiz($lessonId: String!, $attemptId: String, $mode: String) {
    startQuizAttempt(lessonId: $lessonId, attemptId: $attemptId, mode: $mode)
  }
`;

export const GQL_SUBMIT_QUIZ = /* GraphQL */ `
  mutation SubmitQuiz(
    $lessonId: String!
    $attemptId: String!
    $answers: JSON!
  ) {
    submitQuiz(lessonId: $lessonId, attemptId: $attemptId, answers: $answers)
  }
`;

export const GQL_VERIFY_CERTIFICATE = /* GraphQL */ `
  query VerifyCertificate($code: String!) {
    verifyCertificate(code: $code)
  }
`;

export const GQL_TRACK_LESSON_RESOURCE_CLICK = /* GraphQL */ `
  mutation TrackLessonResourceClick($lessonId: String!, $resourceId: String!) {
    trackLessonResourceClick(lessonId: $lessonId, resourceId: $resourceId)
  }
`;

export const GQL_CREATE_COURSE = /* GraphQL */ `
  mutation CreateCourse(
    $title: String!
    $description: String
    $level: CourseLevel
    $objectives: [String!]
    $tags: [String!]
    $estimatedDurationMinutes: Int
    $order: Int
  ) {
    createCourse(
      title: $title
      description: $description
      level: $level
      objectives: $objectives
      tags: $tags
      estimatedDurationMinutes: $estimatedDurationMinutes
      order: $order
    )
  }
`;

export const GQL_UPDATE_COURSE = /* GraphQL */ `
  mutation UpdateCourse(
    $id: String!
    $title: String
    $description: String
    $level: CourseLevel
    $objectives: [String!]
    $tags: [String!]
    $estimatedDurationMinutes: Int
    $order: Int
  ) {
    updateCourse(
      id: $id
      title: $title
      description: $description
      level: $level
      objectives: $objectives
      tags: $tags
      estimatedDurationMinutes: $estimatedDurationMinutes
      order: $order
    )
  }
`;

export const GQL_DELETE_COURSE = /* GraphQL */ `
  mutation DeleteCourse($id: String!) {
    deleteCourse(id: $id)
  }
`;

export const GQL_UPLOAD_COURSE_IMAGE = /* GraphQL */ `
  mutation UploadCourseImage($courseId: String!, $file: Upload!) {
    uploadCourseImage(courseId: $courseId, file: $file)
  }
`;

export const GQL_CREATE_COURSE_MODULE = /* GraphQL */ `
  mutation CreateCourseModule($courseId: String!, $title: String!, $order: Float!) {
    createCourseModule(courseId: $courseId, title: $title, order: $order)
  }
`;

export const GQL_UPDATE_COURSE_MODULE = /* GraphQL */ `
  mutation UpdateCourseModule(
    $courseId: String!
    $moduleId: String!
    $title: String
    $order: Int
  ) {
    updateCourseModule(courseId: $courseId, moduleId: $moduleId, title: $title, order: $order)
  }
`;

export const GQL_DELETE_COURSE_MODULE = /* GraphQL */ `
  mutation DeleteCourseModule($courseId: String!, $moduleId: String!) {
    deleteCourseModule(courseId: $courseId, moduleId: $moduleId)
  }
`;

export const GQL_CREATE_LESSON = /* GraphQL */ `
  mutation CreateLesson(
    $moduleId: String!
    $title: String!
    $youtubeUrl: String
    $videoCompletionAtSeconds: Int
  ) {
    createLesson(
      moduleId: $moduleId
      title: $title
      youtubeUrl: $youtubeUrl
      videoCompletionAtSeconds: $videoCompletionAtSeconds
    )
  }
`;

export const GQL_UPDATE_LESSON = /* GraphQL */ `
  mutation UpdateLesson(
    $id: String!
    $title: String
    $moduleId: String
    $youtubeUrl: String
    $videoCompletionAtSeconds: JSON
  ) {
    updateLesson(
      id: $id
      title: $title
      moduleId: $moduleId
      youtubeUrl: $youtubeUrl
      videoCompletionAtSeconds: $videoCompletionAtSeconds
    )
  }
`;

export const GQL_DELETE_LESSON = /* GraphQL */ `
  mutation DeleteLesson($id: String!) {
    deleteLesson(id: $id)
  }
`;

export const GQL_LESSON_PDFS_ADMIN = /* GraphQL */ `
  query LessonPdfsForAdmin($lessonId: String!) {
    lessonPdfsForAdmin(lessonId: $lessonId)
  }
`;

export const GQL_CREATE_LESSON_PDF = /* GraphQL */ `
  mutation CreateLessonPdf(
    $lessonId: String!
    $file: Upload!
    $title: String
    $sortOrder: Int
  ) {
    createLessonPdf(lessonId: $lessonId, file: $file, title: $title, sortOrder: $sortOrder)
  }
`;

/** Metadata-only PDF update (no file). Omit \`file\` variable. */
export const GQL_UPDATE_LESSON_PDF_META = /* GraphQL */ `
  mutation UpdateLessonPdfMeta(
    $lessonId: String!
    $documentId: String!
    $title: String
    $sortOrder: Int
  ) {
    updateLessonPdf(
      lessonId: $lessonId
      documentId: $documentId
      title: $title
      sortOrder: $sortOrder
    )
  }
`;

/** PDF file replace / multipart; set \`file: null\` in variables and attach via multipart map. */
export const GQL_UPDATE_LESSON_PDF = /* GraphQL */ `
  mutation UpdateLessonPdf(
    $lessonId: String!
    $documentId: String!
    $file: Upload!
    $title: String
    $sortOrder: Int
  ) {
    updateLessonPdf(
      lessonId: $lessonId
      documentId: $documentId
      file: $file
      title: $title
      sortOrder: $sortOrder
    )
  }
`;

export const GQL_DELETE_LESSON_PDF = /* GraphQL */ `
  mutation DeleteLessonPdf($lessonId: String!, $documentId: String!) {
    deleteLessonPdf(lessonId: $lessonId, documentId: $documentId)
  }
`;

export const GQL_CREATE_LESSON_RESOURCE_EXTERNAL_LINK = /* GraphQL */ `
  mutation CreateLessonResourceExternalLink(
    $lessonId: String!
    $type: String!
    $title: JSON!
    $url: JSON!
  ) {
    createLessonResourceExternalLink(
      lessonId: $lessonId
      type: $type
      title: $title
      url: $url
    )
  }
`;

export const GQL_DELETE_LESSON_RESOURCE = /* GraphQL */ `
  mutation DeleteLessonResource($lessonId: String!, $resourceId: String!) {
    deleteLessonResource(lessonId: $lessonId, resourceId: $resourceId)
  }
`;

export const GQL_ADMIN_USERS = /* GraphQL */ `
  query AdminUsers($page: Int, $limit: Int, $q: String, $sort: String) {
    adminUsers(page: $page, limit: $limit, q: $q, sort: $sort)
  }
`;

export const GQL_ADMIN_USER = /* GraphQL */ `
  query AdminUser($id: String!) {
    adminUser(id: $id)
  }
`;

export const GQL_ADMIN_CREATE_LEARNER = /* GraphQL */ `
  mutation AdminCreateLearner($email: String!, $password: String!) {
    adminCreateLearner(email: $email, password: $password)
  }
`;

export const GQL_ADMIN_SET_LEARNER_PASSWORD = /* GraphQL */ `
  mutation AdminSetLearnerPassword($id: String!, $password: String!) {
    adminSetLearnerPassword(id: $id, password: $password)
  }
`;

export const GQL_ADMIN_SET_LEARNER_ACTIVE = /* GraphQL */ `
  mutation AdminSetLearnerActive($id: String!, $active: Boolean!) {
    adminSetLearnerActive(id: $id, active: $active)
  }
`;

export const GQL_ADMIN_DELETE_LEARNER = /* GraphQL */ `
  mutation AdminDeleteLearner($id: String!) {
    adminDeleteLearner(id: $id)
  }
`;

export const GQL_CREATE_QUIZ_FOR_LESSON = /* GraphQL */ `
  mutation CreateQuizForLesson($lessonId: String!) {
    createQuizForLesson(lessonId: $lessonId)
  }
`;

export const GQL_ADD_QUIZ_QUESTION = /* GraphQL */ `
  mutation AddQuizQuestion(
    $quizId: String!
    $questionText: String!
    $correctAnswer: String!
    $explanation: String
    $answerChoices: JSON
  ) {
    addQuizQuestion(
      quizId: $quizId
      questionText: $questionText
      correctAnswer: $correctAnswer
      explanation: $explanation
      answerChoices: $answerChoices
    )
  }
`;

export const GQL_UPDATE_QUIZ_QUESTION = /* GraphQL */ `
  mutation UpdateQuizQuestion(
    $quizId: String!
    $questionId: String!
    $questionText: String
    $correctAnswer: String
    $explanation: String
    $answerChoices: JSON
  ) {
    updateQuizQuestion(
      quizId: $quizId
      questionId: $questionId
      questionText: $questionText
      correctAnswer: $correctAnswer
      explanation: $explanation
      answerChoices: $answerChoices
    )
  }
`;

export const GQL_DELETE_QUIZ_QUESTION = /* GraphQL */ `
  mutation DeleteQuizQuestion($quizId: String!, $questionId: String!) {
    deleteQuizQuestion(quizId: $quizId, questionId: $questionId)
  }
`;
