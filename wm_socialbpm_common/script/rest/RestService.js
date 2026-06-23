/*
 * Copyright (c) 1996-2016 Software AG,
 *
 * Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA,
 * and/or its subsidiaries and/or its affiliates and/or their licensors.
 * Use, reproduction, transfer, publication or disclosure is prohibited
 * except as specifically provided for in your License Agreement with
 * Software AG.
 */
var REST_URLS = {
		
		  //Products svcs
		  PRODUCTS_INSTALLED_GET :{url: '/rest/bc/productList',method:'GET',isArray:true,serverType:SERVER_TYPES.BC},
		
		  //Process/Task type REST svcs
		  TASK_TYPES_GET : {url: '/rest/bc/tasktypes',method:'GET', isArray:true, serverType:SERVER_TYPES.TE},		  
		  PROCESS_TASK_TYPES_GET : {url: '/rest/bc/processtasks/0',method:'GET', isArray:true, serverType:SERVER_TYPES.TE},
		  PROCESS_TASK_TYPES_GET_PROCESS : {url: '/rest/bc/processtasks/1',method:'GET', isArray:true, serverType:SERVER_TYPES.TE},
		  PROCESS_TASK_TYPES_GET_TASK : {url: '/rest/bc/processtasks/2',method:'GET', isArray:true, serverType:SERVER_TYPES.TE},
		  PROCESS_CHILD_INSTANCES_GET:{url:'/rest/bc/processTaskInstance/childProcessInstances',method:'POST', isArray:true , serverType:SERVER_TYPES.TE},
		  
		  //Candybar REST urls
		  CANDYBARS_GET : {url: '/rest/bc/candybars', method:'GET', isArray:true ,serverType:SERVER_TYPES.BC},
		  CANDYBARS_GET_PROCESS : {url: '/rest/bc/candybars/1', method:'GET', isArray:true, serverType:SERVER_TYPES.BC },
		  CANDYBARS_GET_TASK : {url: '/rest/bc/candybars/2', method:'GET', isArray:true ,serverType:SERVER_TYPES.BC},
		  CANDYBARS_GET_POST : {url: '/rest/bc/candybars', method:'POST', isArray:true ,serverType:SERVER_TYPES.BC},
		  
		  //Task Instances REST svcs
		  TASK_LIST_GET: {url: '/rest/bc/tasklist',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_LIST_POST : {url: '/rest/bc/taskList',method:'POST', isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_CREATE_CHILD_TASK:{url: '/rest/bc/collaboration',method:'POST',isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_DETAILS:{url: '/rest/bc/taskDetails',method:'GET',isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_UPDATE_POST:{url: '/rest/bc/taskDetails',method:'PUT',isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_ASSIGNTO:{url: '/rest/bc/tasks/assignTo',method:'PUT',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_ACCEPTFOR:{url:'/rest/bc/tasks/acceptFor',method:'PUT',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_DELEGATE:{url: '/rest/bc/tasks/delegate',method:'PUT',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_DELEGATE_REMOVE:{url: '/rest/bc/tasks/delegate',method:'DELETE',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  UNACCEPTED_TASK_LIST_GET : {url: '/rest/bc/taskList/unacceptedtasks',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  UNACCEPTED_TASK_COUNT_GET : {url: '/rest/bc/taskList/unacceptedtasks/count',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  UNACCEPTED_TASK_GET : {url: '/rest/bc/taskList/unacceptedtasks/tasklist',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_COLLABORATION:{url: '/rest/bc/collaboration/childtask',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_AUDIT_DATA:{url: '/rest/bc/taskAudit',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_INDEX_FIELDS_GET: {url: '/rest/bc/taskTypes/businessDataFields',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  ALLOWED_COLLABORATION_TASKS: {url: '/rest/bc/taskTypes/allowedCollaborationTasks',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  
		  CALENDAR_TASKS : {url:'/rest/bc/taskList/calendarTasks',method:'POST',serverType:SERVER_TYPES.TE},
		  
		  
		  //Task Comments REST svcs
		  TASK_COMMENTS_ALL_GET:{url: '/rest/bc/taskComments/userTasks',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_COMMENTS_ALL_BYPAGE_GET:{url: '/rest/bc/taskComments/paginatedTasks',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_COMMENTS_GET:{url: '/rest/bc/taskComments',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_COMMENTS_POST:{url: '/rest/bc/taskComments',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_COMMENTS_DELETE:{url: '/rest/bc/taskComments/deleteComment',method:'DELETE',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  TASK_TYPE_COMMENTS_GET:{url: '/rest/bc/taskComments',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},	
		  TASK_TYPE_COMMENTS_BYPAGE_GET:{url: '/rest/bc/taskComments/paginatedTaskType',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  //TASK_TYPE_COMMENTS_BYPAGE_GET:{url: '/rest/taskComments/PaginatedTaskType/?tasktype=''startIndex=1&endIndex=5&numOfCommentsPerTask=5',method:'GET',isArray:true},
		  
		  // Activity Stream 
		  //{category}/{containerTypeID}/{pageNumber}/{pageSize}
		  ACTIVITYSTREAM_BY_TYPE_GET:{url:'/rest/bc/globalActivitystream/byType',method:'GET',isArray:true ,serverType:SERVER_TYPES.BC},
		  //{category}/{containerID}/{pageNumber}/{pageSize}
		  ACTIVITYSTREAM_GET:{url: '/rest/bc/globalActivitystream',method:'GET',isArray:true ,serverType:SERVER_TYPES.BC},
		  ACTIVITYSTREAM_COMMENTS_POST:{url: '/rest/bc/globalActivitystream',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  ACTIVITYSTREAM_COMMENTS_DELETE:{url: '/rest/bc/globalActivitystream',method:'DELETE',isArray:true, serverType:SERVER_TYPES.BC, headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  
		  //Twitter stream
		  TWEETS_SEARCH:{url: '/rest/bc/searchTweets',method:'POST',isArray:false ,serverType:SERVER_TYPES.TE},
		  
		  //Task Attachments REST svcs
		  GET_TASK_ATTACHMENTS:{url: '/rest/bc/taskComments/attachments',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  GET_TASK_ATTACHMENTS_COUNT:{url: '/rest/bc/taskComments/attachments',method:'GET',isArray:false ,serverType:SERVER_TYPES.TE},
		  DELETE_TASK_ATTACHMENTS:{url: '/rest/bc/taskComments/attachments',method:'DELETE',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  DOWNLOAD_TASK_ATTACHMENTS:{method:'GET',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Accept":" text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
		  }},
		  ADD_TASK_ATTACHMENTS:{url: '/rest/pub/opentask',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  
		  ADD_TASK_ATTACHMENTS_IS:{url: '/rest/bc/taskAttachments',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},

		  //Task Inbox REST svcs
		  TASK_INBOX_GET:{url:'/rest/bc/taskInboxes',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_INBOX_SAVED_SEARCH_GET:{url:'/rest/bc/keylinks/savedsearches',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_INBOX_TASK_LIST_GET:{url:'/rest/bc/taskList/savedsearches',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_INBOX_TASK_LIST_POST:{url:'/rest/bc/taskList/savedsearches',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},	
		  USER_PREFERENCES_SELECTED_INBOX: {url: '/rest/bc/userpreferences/inboxSelected?preferenceType=sbpmPreferences',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_KL_TASK_LIST_POST:{url:'/rest/bc/taskList/savedsearches',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  
		  //Task Actions REST svcs
		  TASK_ACTION_SUSPEND:{url:'/rest/bc/tasks/suspend', method:'PUT', isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_ACTION_RESUME:{url:'/rest/bc/tasks/resume', method:'PUT', isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_ACTION_SETSTATUS:{url:'/rest/bc/tasks/status', method:'PUT', isArray:false ,serverType:SERVER_TYPES.TE},
		  TASK_ACTION_DELETE:{url:'/rest/bc/tasks', method:'DELETE', isArray:false,serverType:SERVER_TYPES.TE, headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  TASK_ACTION_RESUBMIT:{url:'/rest/bc/tasks/resubmit', method:'PUT', isArray:false ,serverType:SERVER_TYPES.TE},
	      
		  //Task Charts REST svcs
		  TASK_CHARTS_GET:{url:'/rest/bc/keylinks/chartdata',method:'GET',isArray:false ,serverType:SERVER_TYPES.TE},
		  
		  //Start Task(Queue Task)
		  QUEUE_TASK_POST:{url:'/rest/bc/queueTask',method:'POST',isArray:false ,serverType:SERVER_TYPES.TE},
		  
		  SAML_TOKEN : {url : '/socialBPM/uirest/SAMLToken',method : 'GET',isArray : true ,serverType:SERVER_TYPES.BC},
		  
		  //Social Guidance REST svcs
		  TASK_GUIDANCE_DATA:{url: '/rest/bc/guidance',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_TYPE_GUIDANCE_DATA:{url: '/rest/bc/guidance/byTaskTypeId',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},	
		  TASK_GUIDANCE_DATA_BYPAGE:{url: '/rest/bc/guidance/paginatedTask',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_TYPE_GUIDANCE_DATA_BYPAGE:{url: '/rest/bc/guidance/paginatedTaskTypeId',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASK_TYPE_EXPERT_COUNT:{url:'/rest/bc/guidance/expertCount',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TASKID_EXPERT_COUNT:{url:'/rest/bc/guidance/taskExpertCount',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  TAGS_ADD_POST:{url: '/rest/bc/guidance/tags',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  TAGS_DELETE_POST:{url: '/rest/bc/guidance/tags',method:'DELETE',isArray:true ,serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  GET_ALL_PITAGS:{url: '/mws/rest/process/listtags',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  PITAGS_DELETE_POST:{url: '/mws/rest/process/deletetags',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  PITAGS_ADD_POST:{url: '/mws/rest/process/addtags',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  PITAGS_COUNT_GET:{url: '/mws/rest/process/getTagCounts1',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  PITAGS_SHOW_GET:{url: '/rest/bc/process/showtags',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  GET_ALL_TAGS:{url:'/rest/bc/guidance/allTags',method:'GET',isArray:true ,serverType:SERVER_TYPES.TE},
		  ENDORSE_USER_POST:{url: '/rest/bc/guidance/endorse',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  ENDORSE_USER_BY_RATING:{url: '/rest/bc/guidance/endorseByRating',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  //Process Instance REST svcs
		  PROCESS_TASK_INSTANCE_LIST_GET : {url: '/rest/bc/processTaskInstance',method:'GET', isArray:true ,serverType:SERVER_TYPES.TE},
		  PROCESS_INSTANCE_LIST_GET : {url: '/rest/bc/processTaskInstance/instances',method:'POST', isArray:true ,serverType:SERVER_TYPES.BC},
		  PROCESS_MODEL_KEYLINKINFO_GET : {url: '/rest/bc/processTaskInstance/badges',method:'GET', isArray:true ,serverType:SERVER_TYPES.BC},
		  PROCESS_TASK_INSTANCE_SEARCH_POST : {url: '/rest/bc/processTaskInstance/instancesSearch',method:'POST', isArray:true ,serverType:SERVER_TYPES.BC},
		  PROCESS_DETAILS_SUMMARY : {url:'/rest/bc/processTaskInstance/summary',method:'GET',isArray:true ,serverType:SERVER_TYPES.BC},
		  PROCESS_DETAILS_CASE_INSTANCES : {url:'/rest/bc/processTaskInstance/caseInstances',method:'GET',isArray:true ,serverType:SERVER_TYPES.BC},
		  //User Privilege REST svcs
		  USER_FUNCTIONAL_PRIVILEGES : {url: '/rest/bc/privileges/taskType',method:'POST',isArray:true ,serverType:SERVER_TYPES.TE},
		  USER_ACCESS_PRIVILEGES:{url: '/rest/bc/privileges',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  
		  //User Preferences REST svcs
		  GET_USER_PREFERENCES:{url:'/rest/bc/userpreferences',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_MULTIPLE_USER_PREFRENECES: {url:'/rest/bc/userpreferences',method:'POST',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_USER_PREFRENECES_TYPES: {url:'/rest/bc/userpreferences/preferencestype',method:'POST',isArray:false ,serverType:SERVER_TYPES.BC},
		  POST_USER_PREFERENCES:{url:'/rest/bc/userpreferences',method:'PUT',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_WHN_PAGE_SIZE:{url:'/rest/bc/userpreferences/whnPageSize',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_LANDING_PAGE:{url:'/rest/bc/userpreferences/landingPageURL',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_DEFAULT_LANDING_PAGE:{url:'/rest/bc/userpreferences/defaultLandingPage',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  GET_HOME_PAGE:{url:'/rest/bc/landingpageurl',method:'GET',isArray:false ,serverType:SERVER_TYPES.BC},
		  USER_PREFERENCES_DEFAULT_VIEW_COLUMNS: {url: '/rest/bc/userpreferences/tlmDefaultViewColumns',method:'GET',isArray:true ,serverType:SERVER_TYPES.BC},
		  USER_PREFERENCES_UPDATE:{url: '/rest/bc/userpreferences/updatepreference',method:'PUT',isArray:true ,serverType:SERVER_TYPES.BC},
		 // USER_PREFERENCES_PINNED_TASKS: {url: '/rest/userpreferences/pinnedTaskTypeList',method:'GET',isArray:true},

		  GET_ALL_SAVED_SEARCHES:{url:'/rest/bc/keylinks/savedsearches',method:'GET',isArray:true,serverType:SERVER_TYPES.TE},
		  GET_ALL_MYTASK_DBID:{url:'/rest/bc/keylinks/savedsearches/saved.search.all.my.tasks',method:'GET',isArray:false ,serverType:SERVER_TYPES.TE},
		  GET_SAVED_SEARCH_DBID :{url:'/rest/bc/keylinks/savedsearches',method:'GET',isArray:false ,serverType:SERVER_TYPES.TE},
		  
		  
		  //Email REST svcs
		  SEND_MAIL:{url:"/socialBPM/uirest/sendmail",method:'POST',isArray:false ,serverType:SERVER_TYPES.TE},
		  SEND_CASE_MAIL:{url:"/rest/bc/activityStream/mail",method:'POST',isArray:false ,serverType:SERVER_TYPES.BC},
		  SEND_CASE_MAIL_ATTACHMENT:{url:"/rest/bc/activityStream/mailattachments",method:'POST',isArray:false,serverType:SERVER_TYPES.BC},
		  SEND_TASK_REMINDER: {url:"/rest/bc/sendreminder",method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  
		  //Task List saved search REST svcs
		  TASK_LIST_SAVED_SEARCH:{url: '/rest/bc/taskList/savedsearches',method:'GET',isArray:true,serverType:SERVER_TYPES.TE},
		  
		  //Keylinks REST svcs
		  GET_KEYLINKS_COUNT:{url: '/rest/bc/keylinks/count',method:'GET',isArray:true, serverType:SERVER_TYPES.TE},
		  GET_KEYLINKS:{url: '/rest/bc/keylinks/savedsearches',method:'GET',isArray:true, serverType:SERVER_TYPES.TE},
		  UPDATE_KEYLINKS: {url:'/rest/bc/keylinks',method:'PUT',isArray:false, serverType:SERVER_TYPES.TE},		  
		  
		  // Case Permissions
		  
		  CASE_PERMISSION : {url:'/rest/bc/privileges/caseType',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  //CASE Rest Services
		  CASE_LIST_GET: {url: '/rest/bc/caseList',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_LIST_POST : {url: '/rest/bc/caseList',method:'POST', isArray:true, serverType:SERVER_TYPES.BC},
		  
		  GET_CASE_KEYLINKS_METADATA:{url: '/rest/bc/case/savedsearch/metadata',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  GET_CASE_KEYLINKS:{url: '/rest/bc/keylinks/case/savedsearches',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASES_FOR_KEYLINK_POST:{url:'/rest/bc/case/savedsearch',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASES_SAVEDSEARCH_DELETE:{url:'/rest/bc/case/savedsearch',method:'DELETE',isArray:true, serverType:SERVER_TYPES.BC},
		  CASES_SAVEDSEARCH_CRITERIA:{url:'/rest/bc/case/savedsearch/criteria',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  
		  CASE_TASK_INSTANCE_GET: {url: '/rest/bc/caseInstance/tasks',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_PROCESS_INSTANCE_POST: {url: '/rest/bc/caseInstance/processes',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ACTIVITY_HISTORY_POST: {url: '/rest/bc/activityStream',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ACTIVITY_HISTORY_TOTAL_RECORDS_GET: {url: '/rest/bc/activityStream/totalRecords',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_HOURS_LOGGED_POST: {url: '/rest/bc/activityStream/hoursLogged',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_NOTE_POST: {url: '/rest/bc/activityStream/caseNote',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_TASK_DETAILS_GET: {url: '/rest/bc/caseInstance/taskDetails',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_PROCESS_DETAILS_GET: {url: '/rest/bc/caseInstance/processDetails',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_PROCESS_CHANGE_STATUS_POST: {url: '/rest/bc/caseInstance',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ACTIONS_GET: {url: '/rest/bc/caseInstance/actions',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ATTACHMENTS_POST: {url: '/rest/bc/caseInstance/attachments',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ATTACHMENTS_UPLOAD_POST: {url: '/rest/bc/activityStream/attachments',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ATTACHMENT_GET: {url: '/rest/bc/caseInstance/attachment',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ATTACHMENT_DELETE: {url: '/rest/bc/caseInstance/attachments',method:'DELETE',isArray:true, serverType:SERVER_TYPES.BC,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  CASE_COLUMNS_GET : {url: '/rest/bc/caseInstance/columns',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_ACTIONS_POST : {url: '/rest/bc/caseInstance/actions',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  
		  CASE_INSTANCE_DETAILS_GET: {url: '/rest/bc/caseInstance',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_INSTANCE_DETAILS_PUT: {url: '/rest/bc/caseInstance',method:'PUT',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_INSTANCE_ADD:{url:'/rest/bc/caseInstance',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_INSTANCE_UPDATE:{url:'/rest/bc/caseInstance',method:'PUT',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_INSTANCE_DELETE:{url:'/rest/bc/caseInstance',method:'DELETE',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_FORM:{url:'/rest/bc/caseInstance/caseform',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_LOOKUP_FIELD:{url:'/rest/bc/caseInstance/lookup',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_BULK_ACTION : {url:'/rest/bc/caseList/bulk',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  //case task rest services
		  CASE_TASK_DETAILS_POST:{url:'/rest/bc/case/task',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  CASE_TASK_GET:{url:'/rest/bc/case/task',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_TASK_COMMENTS:{url:'/rest/bc/case/task/comments',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_TASK_CREATE:{url:'/rest/bc/case/task/create',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_TASK_ATTACHMENTS:{url:'/rest/bc/case/task/attachments',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_TASK_UPDATE:{url:'/rest/bc/case/task/update',method:'PUT',isArray:false, serverType:SERVER_TYPES.BC},
		  PROCESS_TASK_DETAILS_FOR_CASE : {url:'/rest/bc/caseInstance/entities',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  CASE_FIELD_METADATA: {url:'rest/bc/caseInstance/field',method:'GET', serverType:SERVER_TYPES.BC},
		  INVOKE_CASE_NEW_SEARCH:{url:'rest/bc/caseList/search',method:'POST', serverType:SERVER_TYPES.BC},
		  CASE_TASK_COMPLETE_ACTION_POST:{url:'/rest/bc/case/task/completeCaseTask',method:'POST',isArray:false ,serverType:SERVER_TYPES.BC},
		  
		  //logout rest service
		  LOGOUT_GET:{url:'/rest/bc/logout',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},

		  //User Profile REST svcs
		  USER_PROFILE_GET : {url: '/rest/bc/principal/profile', method:'GET', isArray:false, serverType:SERVER_TYPES.BC},
		  USER_PROFILE_POST : {url: '/rest/bc/principal/profile', method:'POST', isArray:false, serverType:SERVER_TYPES.BC},
		  PROFILE_PIC_GET : {url: '/rest/bc/principal/photo', method:'GET', isArray:false, serverType:SERVER_TYPES.BC},
		  USER_PROFILE_GROUPS : {url: '/rest/bc/principal/group', method:'GET', isArray:false, serverType:SERVER_TYPES.BC},
		  USER_PROFILE_ROLES : {url: '/rest/bc/principal/role', method:'GET', isArray:false, serverType:SERVER_TYPES.BC}, 
		  
		  //SAVED SEARCHES
		  GET_SAVED_SEARCH:{url:'/rest/bc/savedsearch',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  CREATE_SAVED_SEARCH:{url:'/rest/bc/savedsearch',method:'POST',isArray:false, serverType:SERVER_TYPES.TE},
		  UPDATE_SAVED_SEARCH:{url:'/rest/bc/savedsearch',method:'PUT',isArray:false, serverType:SERVER_TYPES.TE},
		  DELETE_SAVED_SEARCH:{url:'/rest/bc/savedsearch',method:'DELETE',isArray:false, serverType:SERVER_TYPES.TE,headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},
		  
		  //LOGO
		  UPLOAD_LOGO:{url:'/rest/bc/customizelogo',method:'PUT',isArray:false, serverType:SERVER_TYPES.BC},
		  GET_LOGO:{url:'/rest/bc/customizelogo',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  DELETE_LOGO:{url:'/rest/bc/customizelogo',method:'DELETE',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  //GROUPTASKTEMPLATES
		  CREATE_GROUPTASK_TEMPLATE:{url:'/rest/bc/groupTaskTemplates',method:'POST',isArray:false, serverType:SERVER_TYPES.TE},
		  DELETE_GROUPTASK_TEMPLATE:{url:'/rest/bc/groupTaskTemplates',method:'DELETE',isArray:false, serverType:SERVER_TYPES.TE},
		  UPDATE_GROUPTASK_TEMPLATE:{url:'/rest/bc/groupTaskTemplates',method:'PUT',isArray:false, serverType:SERVER_TYPES.TE},
		  GET_GROUPTASK_TEMPLATE:{url:'/rest/bc/groupTaskTemplates',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  GET_ALL_GROUPTASK_TEMPLATE:{url:'/rest/bc/groupTaskTemplates',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  
		  //GROUP TASK
		  CREATE_GROUP_TASK_WITH_TEMPLATE:{url:'/rest/bc/groupTask/template',method:'POST',isArray:false, serverType:SERVER_TYPES.TE},
		  CREATE_GROUP_TASK_WITHOUT_TEMPLATE:{url:'/rest/bc/groupTask',method:'POST',isArray:false, serverType:SERVER_TYPES.TE},
		  
		  //SCHEDULE TASK DELEGATION
		  CREATE_SCHEDULE_DELEGATION:{url:'/rest/bc/tasks/delegate/schedule', method:'POST',isArray:false, serverType:SERVER_TYPES.TE},
		  GET_SCHEDULE_DELEGATION:{url:'/rest/bc/tasks/delegate/schedule', method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  DELETE_SCHEDULE_DELEGATION:{url:'/rest/bc/tasks/delegate/schedule', method:'DELETE',isArray:false, serverType:SERVER_TYPES.TE, headers: {
		        "Content-Type": "application/json","Accept":"application/json"
		  }},

		  POLL_SIZE_GROUP_TASK_CREATION:{url:'/rest/bc/groupTask/pollSize',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  POLL_RESULT_GROUP_TASK_CREATION:{url:'/rest/bc/groupTask/pollResult',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  CLEAR_RESULT_GROUP_TASK_CREATION:{url:'/rest/bc/groupTask',method:'DELETE',isArray:false, serverType:SERVER_TYPES.TE},
		  
		  // PROCESS DETAILS
		  PROCESS_ATTACHMENTS:{url:'/rest/bc/processTaskInstance/attachments',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  PROCESS_COMMENTS:{url:'/rest/bc/processTaskInstance/comments',method:'GET',isArray:false, serverType:SERVER_TYPES.TE},
		  SET_PROCESS_PRIORITY:{url:'/rest/bc/processTaskInstance/priority',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  //DASHBOARD
		  GET_DASHBOARDS:{url:'/rest/bc/dashboards/details',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  GET_DASHBOARDS_ALL:{url:'/rest/bc/dashboards',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  GET_DASHBOARDS_LIST:{url:'/rest/bc/dashboards/list',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  GET_DASHBOARD_BY_ALIAS:{url:'/rest/bc/dashboards/details',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		  CREATE_DASHBOARD:{url:'/rest/bc/dashboards',method:'POST',isArray:false, serverType:SERVER_TYPES.BC},
		  UPDATE_DASHBOARD:{url:'/rest/bc/dashboards',method:'PUT',isArray:false, serverType:SERVER_TYPES.BC},
		  DELETE_DASHBOARD:{url:'/rest/bc/dashboards',method:'DELETE',isArray:false, serverType:SERVER_TYPES.BC},
		  DASHBOARD_CHECK_NAME:{url:'/rest/bc/dashboards/available',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  DASHBOARD_CHECK_ALIAS:{url:'/rest/bc/dashboards/availableAlias',method:'POST',isArray:true, serverType:SERVER_TYPES.BC},
		  DELETE_APPSPACE_LAYOUT:{url:'/rest/bc/dashboards/layouts',method:'DELETE',isArray:true, serverType:SERVER_TYPES.BC},
		  IS_PROXY : {url: '/rest/bc/proxy',method:'POST', isArray:true, serverType:SERVER_TYPES.BC, headers: {
			  "Content-Type": "application/json","Accept":"application/json"
		  }},
		  
		  GET_START_TASK_PAGE_CUSTOM_DASHBOARD_DBID:{url:'/rest/bc/dashboards/details/bc.widget.dashboard.startTaskPageCustomization',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  GET_TASK_DETAILS_CUSTOM_DASHBOARD_DBID:{url:'/rest/bc/dashboards/details/bc.widget.dashboard.taskDetailsCustomization',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  GET_PROCESS_DETAILS_CUSTOM_DASHBOARD_DBID:{url:'/rest/bc/dashboards/details/bc.widget.dashboard.processDetailsCustomization',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  GET_CASE_DETAILS_CUSTOM_DASHBOARD_DBID:{url:'/rest/bc/dashboards/details/bc.widget.dashboard.caseDetailsCustomization',method:'GET',isArray:false, serverType:SERVER_TYPES.BC},
		  
		  GET_TASK_ENGINE_STATUS: {url:'/rest/bc/connectivity/taskEngineStatus',method:'GET',isArray:true, serverType:SERVER_TYPES.BC},
		 
		  //GADGETS
		  GET_GADGETS_METADATA: {url:'/rest/bc/gadgeturls',method:'GET',isArray:true,serverType:SERVER_TYPES.BC},
		  
		  // People picker url's
          GET_ALL_DIRECTORIES : {url: '/rest/bc/peoplepicker/directories',method:'GET', isArray:true, serverType:SERVER_TYPES.TE},
          SEARCH_PRINCIPAL : {url: '/rest/bc/peoplepicker/searchPrincipal',method:'POST', isArray:true, serverType:SERVER_TYPES.TE},
          KEEPALIVE_GET: {url:'/rest',method:'GET',serverType:SERVER_TYPES.BC}

};

var restAuthenticated = false;
var remoteRESTAuthenticated = false;
var PATH_SHASH ="/";
var PROTOCOL_HTTP ="http";
var PROTOCOL_HTTPS ="https";
var TEUrl = undefined;
var TESource = undefined;

var RestService = Classes.extend({

	self : this,
	restObject : {},
	url:function(url){
		this.restObject["url"]=url;
		this.setDefaultRestObject();
		return this;
	},
	method:function(methodName){
		this.restObject["method"]=methodName;
		return this;
	},
	success:function(successFunction){
		this.restObject["success"]=successFunction;
		return this;
	},
	error:function(errorFunction){
		this.restObject["error"]=errorFunction;
		return this;
	},
	scope:function(scope){
		this.restObject["scope"]=scope;
		return this;
	},
	header:function(key,value){
		if(!this.restObject["header"]){
			this.restObject["header"]= new Object();
		}
		this.restObject["header"][key]=value;
		return this;
	},
	requestData:function(data){
		this.restObject["data"]=data;
		return this;
	},
	remote:function(isRemote){
		this.restObject["remote"]=isRemote;
		return this;
	},
	cors:function(isCORS){
		this.restObject["cors"]=isCORS;
		return this;
	},
	proxy:function(isProxy){
		this.restObject["proxy"]=isProxy;
		return this;
	},
	serverAlias:function(serverAlias){
		this.restObject["serverAlias"]=serverAlias;
		return this;
	},
	accept:function(accept){
		this.restObject["accept"]=accept;
		return this;
	},
	gadgetConfig:function(gadgetConfig){
		this.restObject["gadgetConfig"]=gadgetConfig;
		return this;
	},
	caching:function(cacheConfig){
		this.restObject["cacheConfig"]=cacheConfig;
		return this;
	},
	parameter:function(parameter){
		this.restObject["parameter"]=parameter;
		return this;
	},
	setDefaultRestObject:function(){
		this.restObject["method"]="GET";
		this.restObject["success"]=null;
		this.restObject["error"]=null;
		this.restObject["scope"]=null;
		this.restObject["data"]=null;
		this.restObject["remote"]=false;
		this.restObject["cors"]=false;
		this.restObject["proxy"]=false;
		this.restObject["serverAlias"]=null;
		this.restObject["gadgetConfig"]=null
	},
	
	prepareRestInvocation :function(restObject){
		this.restObject = restObject;
		var httpURL = {};
		

		if(this.restObject.url){
			httpURL.url=angular.copy(this.restObject.url);
		}
		httpURL.successHandle= function(response, status, headers, config){
			this.restObject={};
		};
		httpURL.errorHandle= function(response, status, headers, config){
			if(this.restObject&&this.restObject.scope){
				this.restObject.scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response,"source":this.restObject.scope.instance});
			}
			this.restObject={};
		};
		if(this.restObject.success){
			var successCallback = this.restObject.success;
			var scope = this.restObject.scope;
			httpURL.successHandle=function(response, status, headers, config){
				successCallback(response,scope, status, headers, config)
			};
		}
		if(this.restObject.error){
			var errorCallback = this.restObject.error;
			var scope = this.restObject.scope;
			httpURL.errorHandle=function(response, status, headers, config){
				if(status == 401 && httpURL.serverType == SERVER_TYPES.BC){
					window.location.reload();
				}else{
					errorCallback(response,scope, status, headers, config)
				}
			};
		}
		if(this.restObject.method){
			httpURL.method=this.restObject.method;
		}else{
			httpURL.method="GET";
		}
		if(this.restObject.data){
			httpURL.data=this.restObject.data;
		}
		if(this.restObject.cacheConfig){
			httpURL.caching =this.restObject.cacheConfig; 
		}
		if(this.restObject.parameter){
			httpURL.parameter =this.restObject.parameter; 
		}
		if(this.restObject.header){
			httpURL.headers=this.restObject.header; 
		}
		return httpURL;
	},
	
	getTaskEngineUrl : function(){
		return $http({"url":"/rest/bc/userpreferences",
			          "method":"POST",
			          "data":{'userPreferenceInput':[{'preferenceName':'TEUrl','preferenceType':'sbpmPreferences'},{'preferenceName':'TESource','preferenceType':'sbpmPreferences'}]} });
		},
	//Returns the version of Internet Explorer or a -1
	returnIEVersion:function(){
		var msIExplorer = -1; 
		  if (navigator.appName == 'Microsoft Internet Explorer')
		  {
		   var uagent = navigator.userAgent;
		   var re  = new RegExp("MSIE ([0-9]{1,}[\.0-9]{0,})");
		   if (re.exec(uagent) != null)
		     msIExplorer = parseFloat( RegExp.$1 );
		  }
		  else if (navigator.appName == 'Netscape')
		  {
		    var uagent = navigator.userAgent;
	  var re  = new RegExp("Trident/.*rv:([0-9]{1,}[\.0-9]{0,})");
		    if (re.exec(uagent) != null)
		  	  msIExplorer = parseFloat( RegExp.$1 );
		  }	
		  return msIExplorer;
	},
	
	/**
	 * GET invocation
	 * @return GET REST Service handler
 	 */
	invoke:function(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig,timeout,timeoutCallback){
		if(arguments.length==0){
			var httpURL= this.prepareRestInvocation(this.restObject);
			//local invocation with function chaining
			if(this.restObject&&!this.restObject.remote){
				httpURL.withCredentials = true;
				
				if(this.restObject.accept&&this.restObject.accept=="application/xml"){
					httpURL.transformResponse = function(data) {
		                // string -> XML document object
		                return jQuery.parseXML(data);
		            }
				}else if(this.restObject.accept&&this.restObject.accept=="text/plain"){
					httpURL.transformResponse = function(data) {
		                return data;
		            }
				}
				
				this.$http(httpURL).success(httpURL.successHandle).error(httpURL.errorHandle);
			
			}//remote invocation with function chaining
			else if(this.restObject&&this.restObject.remote){
				if(!this.restObject.cors&&!this.restObject.proxy){
					this.restObject.cors=true;
				}
				
				this.invokeREST(httpURL,httpURL.successHandle,
								httpURL.errorHandle,this.restObject.parameter,
								this.restObject.data,
								this.restObject.scope, 
								null, this.restObject.gadgetConfig,
								this.restObject.cors, 
								this.restObject.serverAlias,
								timeout,
								timeoutCallback)
			}
		}else{
			var _self = this;
			
			var processUrlString = function(urlString){
				urlString = _self.addPathParams(urlString,pathParams);	
				urlString = _self.addQueryParameters(urlString,parameters);	
				var successFunc = function(response, status, headers, config) {
					 _self.offlineRESTWrapperService.onSuccess(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig, response);
				
					successCallback(response, status, headers, config,scope,gadgetConfig);
				};
				var errorFunc = function(response,status, headers, config) {
					if((typeof config.handleError != 'undefined' || config.handleError == false)){
						console.log("Skipping error Error block for : "+config.url)
						return;
					}
					
					_self.offlineRESTWrapperService.onError(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig);
					
					if(response){
						if(status == 401 && !_self.offlineRESTWrapperService.offlineDataService.serviceWorkerConfig.isRenderingInMBC() && URLobj.serverType == SERVER_TYPES.BC){
                            // SBP-3559 - reload window only once on 401 
                            if (window.localStorage) {
                                if (localStorage.getItem(BC_CONSTANTS.WINDOW_CONSTANTS.BC_401_RETRY) !== null) {
                                    localStorage.removeItem(BC_CONSTANTS.WINDOW_CONSTANTS.BC_401_RETRY);
                                    // skip reload
                                } else {
                                    localStorage.setItem(BC_CONSTANTS.WINDOW_CONSTANTS.BC_401_RETRY, "1");
                                    window.location.reload();
                                }
                            } else {
                                window.location.reload();
                            }
						}else{
							errorCallback(response,status, headers, config,scope,gadgetConfig);
						}
					}
				};
				
				//To form the final URL
				var httpURL;
				if(URLobj.headers==undefined && URLobj.method=='GET' && _self.returnIEVersion()>0){
				URLobj.headers = new Object();
				URLobj.headers['If-Modified-Since']='Mon, 26 Jul 1997 05:00:00 GMT';
				URLobj.headers['Cache-Control']='no-cache';
				URLobj.headers['Pragma']='no-cache';
		 	     }
				if(data == null){
					httpURL = {method: URLobj.method, url: urlString,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc,httpTimeout:timeout,timeoutError:timeoutCallback} ;
				}else{
					httpURL = {method: URLobj.method, url: urlString,data:data,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc,httpTimeout:timeout,timeoutError:timeoutCallback} ;
				}
				
				if(data&&data.requestHeaders&&data.requestHeaders.accept=="application/xml"){
					httpURL.transformResponse = function(data) {
						// string -> XML document object
						return jQuery.parseXML(data);
					}
				}
				if(URLobj.serverType){
					httpURL["serverType"]=URLobj.serverType;
				}
				
				if(scope && scope.offlineDB) {
					_self.offlineRESTWrapperService.lookupCache
					(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig)
					.then(function(response){
						//To make XMLHTTPRequest for data
						if (URLobj.fetchDataFromServer) {
							this.$http(httpURL).success(successFunc).error(errorFunc);
						}
					})
				} else {
					this.$http(httpURL).success(successFunc).error(errorFunc);
				}
			}
			
			if(!this.rootScope.requests401){
				this.rootScope.requests401 = [];
			}
			var urlString = URLobj.url;
			if(TESource === 'IS' && URLobj.serverType == SERVER_TYPES.TE)
				urlString = urlString.split(urlString.slice(0,5))[1]; // removing "/rest" for url for IS Server 
			if(URLobj.serverType!=SERVER_TYPES.BC){
				if(!TEUrl && TEUrl != ""){			
					//Promise call to get Task Engine URL
					this.getTaskEngineUrl().then(function(response){
						if(response){						
							TEUrl = response.data.TEUrl[0];
							TESource = response.data.TESource[0];
							if(TEUrl==""){
								if(scope && scope.hideLoaderIcon)
									scope.hideLoaderIcon();
								return TASK_ENGINE_STATUS.BLOCKED;
							}
							else if(TEUrl!=""){
								urlString = TEUrl + urlString;
								processUrlString(urlString);
							}
						}
					});
				} else {
					if(TEUrl==""){
						if(scope && scope.hideLoaderIcon)
							scope.hideLoaderIcon();
						return TASK_ENGINE_STATUS.BLOCKED;
					}
					else if(TEUrl!=""){
						urlString = TEUrl + urlString;
						processUrlString(urlString);
					}
				}
			} else {
				processUrlString(urlString);
			}

			
		}
	},
	
	
	
	
	/* Used for Gadget based invocations */
	
	/*Manual configuration fro Gadget Config
	 * var gadgetConfig= {
    	  "params":{
              "servers":{
            	"<SERVER_ALIAS>":{ "serverType":"<SERVER_TYPE>" , "host":"<SERVER_HOST>", "port":"<PORT>", "protocol":"<PROTOCOL>"},  
                "IS1": { "serverType":"IS" , "host":"localhost", "port":"5555", "protocol":"http"},
                "MWS1":{"serverType":"MWS" , "host":"localhost", "port":"8585", "protocol":"http"}
               } 
          }               
      };*/
	
	
	invokeREST:function(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig, isCrossOriginRequest, serverAlias,timeout,timeoutCallback){
		var urlString = angular.copy(URLobj.url);
		if(urlString === REST_URLS.IS_PROXY.url && !URLobj.headers){
			URLobj.headers = { "Content-Type": "application/json","Accept":"application/json" };
		}
		var _this=this;
		if(isCrossOriginRequest){
			if(!gadgetConfig.params.servers[serverAlias]){
				scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.INVALID_SERVER_ALIAS_ERROR_MESSAGE,"source":scope.instance});
				return;
			}
			var server = gadgetConfig.params.servers[serverAlias];
			if(urlString.startsWith(PATH_SHASH) || 
						(!urlString.startsWith(PATH_SHASH) && 
								(!urlString.startsWith(PROTOCOL_HTTP) || 
										!urlString.startsWith(PROTOCOL_HTTPS)))){
               if(!urlString.startsWith(PATH_SHASH)){
                      urlString+=PATH_SHASH+urlString; //add slash if url does not start with http or https
               }
               if(server.port && server.port!=null && server.port!='null' && server.port!=''){
                      urlString=server.protocol+"://"+server.host+":"+server.port+urlString
               }else{
                      urlString=server.protocol+"://"+server.host+urlString
               }
           }

			var getSAMLToken = this.$http.get("/socialBPM/uirest/SAMLToken");
			
			if(gadgetConfig.params.servers[serverAlias].serverType=="IS"||gadgetConfig.params.servers[serverAlias].serverType=="Integration Server"){
				this.$q.all([getSAMLToken]).then(function(response) {
					 var samlToken = response[0].data;
					 /*var samlheader = {
								'SAMLAssertion':function(){
									return encodeURIComponent(atob(samlToken));
								}
					 }*/
				 	var samlheader = function(){
						 try {
							 var oBase64Converted = atob(samlToken);
							 var oEncoded = encodeURIComponent(oBase64Converted);
							 return oEncoded;
						 } catch (exception) {
							 console.log("SAML>>>>>>>>"+exception);
						 }
					 }
					 var urlObj = angular.copy(URLobj);
					 if(!urlObj.headers){
						urlObj.headers = new Object();
				 	 }
					 urlObj.headers['SAMLAssertion']=samlheader;
					 urlObj.url=urlString;
					 var corsRESTInvocation = this.$http(urlObj);
					 var successFunc = function(response, status, headers, config) {
							_this.offlineRESTWrapperService.onSuccess(URLobj,successCallback,errorCallback,parameters,data,scope, 
																		pathParams, gadgetConfig, response);
				 
							successCallback(response, status, headers, config,scope,gadgetConfig);
					};
		
					var errorFunc = function(response,status, headers, config) {
						_this.offlineRESTWrapperService.onError(URLobj,successCallback,errorCallback,parameters,data,scope, 
																pathParams, gadgetConfig);
						
						if(status!=0){
							if(status == 401 && !_this.offlineRESTWrapperService.offlineDataService.serviceWorkerConfig.isRenderingInMBC() 
							   && urlObj.serverType == SERVER_TYPES.BC){
								window.location.reload();
							}else{
								errorCallback(response,status, headers, config,scope,gadgetConfig);
							}
						}
					};
					
					if(scope && scope.offlineDB) {
						_this.offlineRESTWrapperService.lookupCache
						(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig)
						.then(function(response){
							//To make XMLHTTPRequest for data
							if (URLobj.fetchDataFromServer) {
								corsRESTInvocation.success(successFunc).error(errorFunc);
							}
						})
					} else {
						corsRESTInvocation.success(successFunc).error(errorFunc);
					}
					
			     }).catch(function(error){
					_this.offlineRESTWrapperService.onError(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig);	 
				 });//SAML promise
			}else if(gadgetConfig.params.servers[serverAlias].serverType=="MWS"){
				
				this.$q.all([getSAMLToken]).then(function(response) { 
					 var samlToken = response[0].data;
					 samlToken = samlToken.replace(/\+/g,'%2B');
					 samlToken = samlToken.replace(/\=/g,'%3D');
					 var authenticate = this.$http({
					        url: server.protocol+"://"+server.host+":"+server.port+"/rest/bc/authenticate",
					        method: "POST",
					        data: "SAMLResponse="+ samlToken,
					        withCredentials : true,
					        headers:{
								'Content-Type': function(){
									return 'application/x-www-form-urlencoded';
								}
							}
					 });
					 authenticate.success(function(response, status, headers){
						 console.log();
						 var server = gadgetConfig.params.servers[serverAlias];
							urlString = _this.addPathParams(urlString,pathParams);	
							urlString = _this.addQueryParameters(urlString,parameters);	
							var successFunc = function(response, status, headers, config) {
									successCallback(response, status, headers, config,scope,gadgetConfig);
							};
							var errorFunc = function(response,status, headers, config) {
								if(status!=0){
									if(status == 401 && URLobj.serverType == SERVER_TYPES.BC){
										window.location.reload();
									}else{
										errorCallback(response,status, headers, config,scope,gadgetConfig);
									}
								}
							};
							var httpURL;
							if(data == null){
								httpURL = {method: URLobj.method, url: urlString,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
							}else{
								httpURL = {method: URLobj.method, url: urlString,data:data,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
							}
							
							
							_this.$http(httpURL).success(successFunc).error(errorFunc);
					 });
					 authenticate.error(function(response, status, headers){
						 var server =gadgetConfig.params.servers[serverAlias];
						 scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.AUTHENTICATION_ERROR_MESSAGE.replace("{0}",server.host).replace("{1}",server.port),"source":scope.instance});
					 });
			     });
			}else if(gadgetConfig.params.servers[serverAlias].serverType=="AA"){
				
				this.$q.all([getSAMLToken]).then(function(response) { 
					 var samlToken = response[0].data;
					 samlToken = samlToken.replace(/\+/g,'%2B');
					 samlToken = samlToken.replace(/\=/g,'%3D');
					 
					 var AASAMLRequest = "<platform><login><samlToken><![CDATA["+samlToken+"]]></samlToken></login></platform>";
					 var authenticate = this.$http({
					        url: 'http://'+server.host+":"+server.port+"/networking/rest/login/samlAssertion",
					        method: "POST",
					        data: AASAMLRequest,
					        withCredentials : true,
					        headers:{
								'Content-Type': function(){
									return 'application/xml';
								}
							}
					 });
					 authenticate.success(function(response, status, headers){
						 console.log();
						 var server = gadgetConfig.params.servers[serverAlias];
							urlString = _this.addPathParams(urlString,pathParams);	
							urlString = _this.addQueryParameters(urlString,parameters);	
							var successFunc = function(response, status, headers, config) {
									successCallback(response, status, headers, config,scope,gadgetConfig);
							};
							var errorFunc = function(response,status, headers, config) {
								if(status!=0){
									if(status == 401 && URLobj.serverType == SERVER_TYPES.BC){
                                        window.location.reload();
									}else{
										errorCallback(response,status, headers, config,scope,gadgetConfig);
									}
								}
							};
							var httpURL;
							if(data == null){
								httpURL = {method: URLobj.method, url: urlString,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
							}else{
								httpURL = {method: URLobj.method, url: urlString,data:data,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
							}
							
							
							_this.$http(httpURL).success(successFunc).error(errorFunc);
					 });
					 authenticate.error(function(response, status, headers){
						 var server =gadgetConfig.params.servers[serverAlias];
						 scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.SAML_ASSERTION_ERROR_MESSAGE.replace("{0}",server.host).replace("{1}",server.port),"source":scope.instance});
					 });
			     });
			} else{ //Handling Others using CORS            
                           urlString = _this.addPathParams(urlString,pathParams); 
                           urlString = _this.addQueryParameters(urlString,parameters);   
                           var successFunc = function(response, status, headers, config) {
                                         successCallback(response, status, headers, config,scope,gadgetConfig);
                           };
                           var errorFunc = function(response,status, headers, config) {
                                  if(status!=0){
                                         if(status == 401){
                                                errorCallback(response,status, headers, config,scope,gadgetConfig);
                                         }else{
                                                errorCallback(response,status, headers, config,scope,gadgetConfig);
                                         }
                                  }
                           };
                           var httpURL;
                           if(data == null){
                                  httpURL = {method: URLobj.method, url: urlString,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
                           }else{
                                  httpURL = {method: URLobj.method, url: urlString,data:data,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc} ;
                           }
                           
                           
                           _this.$http(httpURL).success(successFunc).error(errorFunc);
                           
                     }
		
		}else{
			//Used for Proxy invocations
			
			/*var server = gadgetConfig.params.servers[serverAlias];
			urlString="http://"+server.host+":"+server.port+urlString	*/ 
			urlString = this.addPathParams(urlString,pathParams);	
			urlString = this.addQueryParameters(urlString,parameters);	
			var successFunc = function(response, status, headers, config) {
				_this.offlineRESTWrapperService.onError(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig);
				
				successCallback(response, status, headers, config,scope,gadgetConfig);
			};
			var errorFunc = function(response,status, headers, config) {
				_this.offlineRESTWrapperService.onError(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig);
				
				if(status!=0){
					if(status == 401 && !_this.offlineRESTWrapperService.offlineDataService.serviceWorkerConfig.isRenderingInMBC() && URLobj.serverType == SERVER_TYPES.BC){
						window.location.reload();
					}else{
						errorCallback(response,status, headers, config,scope,gadgetConfig);
					}
				}
			};
			var httpURL;
			if(data == null){
				httpURL = {method: URLobj.method, url: urlString,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc, httpTimeout:timeout,timeoutError:timeoutCallback} ;

			}else{
				httpURL = {method: URLobj.method, url: urlString,data:data,withCredentials: true,headers:URLobj.headers,successHandle:successFunc,errorHandle:errorFunc, httpTimeout:timeout,timeoutError:timeoutCallback} ;
			}
			
			if(data&&data.requestHeaders&&data.requestHeaders.accept=="application/xml"){
				httpURL.transformResponse = function(data) {
	                // string -> XML document object
	                return jQuery.parseXML(data);
	            }
			}
			
			if(scope && scope.offlineDB) {
				_this.offlineRESTWrapperService.lookupCache
				(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig)
				.then(function(response){
					//To make XMLHTTPRequest for data
					if (URLobj.fetchDataFromServer) {
						this.$http(httpURL).success(successFunc).error(errorFunc);
					}
				})
			} else {
				this.$http(httpURL).success(successFunc).error(errorFunc);
			}
			
		}
		
		
	},
	
	addPathParams: function(urlString,pathParams){
		if(pathParams){
			if(pathParams.constructor == String){
				 urlString = urlString + '/' + pathParams;
			}else if(pathParams.constructor == Array){
				for(i=0;i<pathParams.length;i++){
					 urlString = urlString + '/' + pathParams[i];
				}
			}
		}
		return urlString;
	},
	addQueryParameters: function(urlString,queryParams){
		if(queryParams){
			for(i=0;i<queryParams.length;i++){
				if(i==0){
					urlString = urlString + '?' + queryParams[i].name + "=" + queryParams[i].value;
				}else{
					urlString = urlString + '&' + queryParams[i].name + "=" + queryParams[i].value;
				}
			}
		}
		return urlString;
	},
	
	getHostName : function(url) {
	    var match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
	    if (match != null && match.length > 2 && typeof match[2] === 'string' && match[2].length > 0) {
	    return match[2];
	    }
	    else {
	        return null;
	    }
	},
	
});

(function (){
	var RestServiceProvider = Classes.extend({       
		instance: new RestService(),
		$get: ['$http','$rootScope','$q','$cookies','OfflineRESTWrapperServiceProvider',function ($http,rootScope, $q,$cookies,OfflineRESTWrapperService){
			   this.instance.$http = $http;
			   this.instance.$q=$q;
			   this.instance.$cookies=$cookies;
			   this.instance.offlineRESTWrapperService=OfflineRESTWrapperService;
			   this.instance.rootScope=rootScope;
			   window.$http = $http;
	           return this.instance;
	    }]
	});

	var taskDescriptionInterceptor =  ['$rootScope','$q',function(scope, $q) {
		return {
			'response': function(response) {
				if (response.config && response.config.url) {
					if (response.config.url.indexOf('/rest/bc/taskDetails') > -1 && response.config.method === 'GET') {
						response.data.description = atob(response.data.description);
					} else if (response.config.url.indexOf('/rest/bc/taskList') > -1 && response.config.method === 'POST') {
						if (response.data.tasks && response.data.tasks.length > 0) {
							for (var i = 0; i < response.data.tasks.length; i++) {
								var task = response.data.tasks[i];
								if (task.description) {
									task.description = atob(task.description);
								}
							}
						}
					}
				}
				return response;
			}
		}
	}];

	angular.module('SBPM.RestService',['BC.OfflineRESTWrapperService'])
	.factory('timeoutInterceptor',function($q,$timeout){
		return {
			'request':function(config){
				if(config.httpTimeout){
					config.timeout = $timeout(function(){ config.timedOut = true },config.httpTimeout,false);
				}
				return config;
			},
			'responseError':function(response){
				if(response && response.config && response.config.timedOut == true){
					//timeout is true
					if(response.config.timeoutError){
						response.config.timeoutError();
					}
				}
				return $q.reject(response);
			}
		}
	})
	.config(['$httpProvider', function($httpProvider) {
		$httpProvider.interceptors.push('timeoutInterceptor');
		//$httpProvider.interceptors.push(taskDescriptionInterceptor);
	}])
	.provider('RestServiceProvider',RestServiceProvider);
}());