// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ActivityStreamService = Classes.extend({
	
	globalPathParam : ["all","all",1,10],
	
	getGlobalRequestParams:function(startIndex,endIndex, commentsSize){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getGlobalRequestParams()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "startIndex").replace("{1}",startIndex));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "endIndex").replace("{1}",endIndex));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "commentsSize").replace("{1}",commentsSize));
		var parameters = new Array();
		var param1 = new Object();
		var param2 = new Object();
		var param3 = new Object();
		param1.name = "startIndex";
		param1.value = startIndex;
		param2.name = "endIndex";
		param2.value = endIndex;
		param3.name = "numOfCommentsPerTask";
		param3.value = commentsSize;
	    
		parameters.push(param1);
		parameters.push(param2);
		parameters.push(param3);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getGlobalRequestParams()"));
		return parameters;
	},
	getTaskIdRequestPathParams:function(taskId,pageNumber, pageSize){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskIdRequestPathParams()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",taskId));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",pageNumber));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
		var parameters = new Array();
		parameters.push(taskId);
		parameters.push(pageNumber);
		parameters.push(pageSize);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskIdRequestPathParams()"));
		return parameters;
	},
	
	refreshTaskTypeCommentsAll:function(restClient, parameters, pathparam,scope,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshTaskTypeCommentsAll()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pathparam").replace("{1}",JSON.stringify(pathparam)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
		var restUrl = REST_URLS.TASK_TYPE_COMMENTS_BYPAGE_GET;
		if(source == "STANDALONE"){
			restUrl = REST_URLS.TASK_TYPE_COMMENTS_GET;
			parameters = [];
		}
		var _this = this;
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", restUrl.url));
		restClient.invoke(restUrl, function(response,status,header,config,scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", restUrl.url).replace("{1}", JSON.stringify(response)));
			var commentListLength=0;
			if( response.taskCommentsByTaskTypeId != undefined){
				var taskComments = response.taskCommentsByTaskTypeId;
				scope.taskCommentsAll=taskComments;
				commentListLength = scope.taskCommentsAll.length;
				scope.showLoaderImage = false;
				if(taskComments.length<scope.noOfContainerPerCall){
					scope.showCommentsMoreButton = false;
				}else{
					scope.showCommentsMoreButton = true;
				}
			}else if(response && response.taskComments){
				var taskComments = response.taskComments;
				scope.taskComments=taskComments;
				commentListLength = scope.taskComments.length;
				scope.showLoaderImage = false;
				if(taskComments.length<response.totalComments){
					scope.showCommentsMoreButton = false;
				}else{
					scope.showCommentsMoreButton = true;
				}
			}else{
				scope.showLoaderImage = false;
				scope.showCommentsMoreButton = false;
				scope.taskCommentsAll = [];
				commentListLength = scope.taskCommentsAll.length;
			}

			
			// initialize the pageNum For each TaskID.
			scope.EachTaskpageNum=[];
			for(var i=0;i<commentListLength;i++){
				scope.EachTaskpageNum.push(1);
			}
			
			// initialize the taskNext For each TaskID.
			scope.EachTaskNext=[];
			for(var i=0;i<commentListLength;i++){
				scope.EachTaskNext.push(0);
			}
		}, function() {
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", restUrl.url).replace("{1}", " "));
			scope.showLoaderImage = false;
		},parameters,"",scope, pathparam);
		
		},
	
	postTaskComment:function(taskComment,restClient,config,scope){
		var _this = this;
		_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","postTaskComment()"));
		_this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskComment").replace("{1}",JSON.stringify(taskComment)));
		
		_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url));
		restClient.invoke(REST_URLS.TASK_COMMENTS_POST, 
			function(response,status, headers, config,scope,widgetConfig) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url).replace("{1}", JSON.stringify(response)));
				var parameters = [{"startIndex":"1","endIndex":"10","numOfCommentsPerTask":"5"}];
				var comments;		
				if(widgetConfig.params.activityStreamType == "GLOBAL"){
					_this.refreshActivityStreamByType(scope,["all","all",1,10]);
				}else if(widgetConfig.params.activityStreamType == "STANDALONE"){
					var pathparam = [];
					pathparam.push(taskComment.taskId);
					pathparam.push(1);
					pathparam.push(5);
					_this.refreshTaskTypeCommentsAll(restClient,parameters,pathparam,scope,"STANDALONE");
				}else{
					// init pathparam accordingly
					_this.refreshActivityStreamByType(scope,["all","all",1,10]);
				}
				taskComment.replyText = "";
			}, 
			function(error) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url).replace("{1}", JSON.stringify(error)));
				jQuery("#stream_editor").val("");
				 _this.partialsLoaderService.launchAlertBox(error);
														
			},"",JSON.stringify(taskComment),scope,null,config);	
	},
	
	
	
	getTaskCommentsAll:function(restClient, parameters,$scope){
		var scope = $scope;
		var _this = this;
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskCommentsAll()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
		
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url));
		restClient.invoke(REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET, function(response) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", JSON.stringify(response)));
			var taskCommentsAll = [];
			var EachTaskpageNum=[];
			
			if(response.taskCommentsAll !=undefined){
				taskCommentsAll = response.taskCommentsAll;
				scope.showLoaderImage = false;
				if(taskCommentsAll.length<10){
					scope.showCommentsMoreButton = false;
				}
			}
			
			// initialize the pageNum For each TaskID.
			EachTaskpageNum = Array.apply(null, new Array(taskCommentsAll.length)).map(Number.prototype.valueOf,1);
			
			scope.taskCommentsAll = scope.taskCommentsAll.concat(taskCommentsAll);
			scope.EachTaskpageNum = EachTaskpageNum;
		}, function(response,status,headers) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", " "));
		},parameters,null,scope,null);
	},

	
	refreshTaskCommentsAll:function($scope, restClient, parameters){
		var scope = $scope;
		
		var _this = this;
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshTaskCommentsAll()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
		
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url));
		restClient.invoke(REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET, function(response) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", JSON.stringify(response)));
			scope.headerPanelText = MessageConstants.ACTIVITYSTREAMALL_MESSAGE;
			scope.headerPanelTaskType = "All";
			
			if(response.taskCommentsAll != undefined){
				var taskComments = response.taskCommentsAll;
				$scope.taskCommentsAll= taskComments;
				scope.showLoaderImage = false;
				if(taskComments < 10)
					scope.showCommentsMoreButton = false;
				else
					scope.showCommentsMoreButton = true;
			}else{
				$scope.taskCommentsAll=[];
			}
			// initialize the pageNum For each TaskID.
			scope.EachTaskpageNum=[];
			for(var i=0;i<scope.taskCommentsAll.length;i++){
				scope.EachTaskpageNum.push(1);
			}
			
			
			if ($scope.taskCommentsAll == undefined || $scope.taskCommentsAll.length == 0) {
				$scope.gadgetService
				.showNoData(
						PanelConstants.WHN_ACTIVITY_STREAM,
						MessageConstants.NO_DATA_AVAILABLE);
			} else {
				$scope.gadgetService
				.showNoData(
						PanelConstants.WHN_ACTIVITY_STREAM,
						'');
			}
			
			if(response.next == 0){
				scope.showCommentsMoreButton = false;
				scope.ActStream_next = 0;
			}else{
				scope.ActStream_next = response.next;
				scope.showCommentsMoreButton = true;
			}
			
			scope.showLoaderImage = false;
			}, function(response,status,headers,config) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", " "));
				scope.showLoaderImage = false;
			},parameters,null,scope,null);
	},
	
	refreshActivityStreamByType:function($scope,pathparam){
		var scope = $scope;
		var _this = this;
		this.restClient.invoke(REST_URLS.ACTIVITYSTREAM_BY_TYPE_GET, function(response) {
			
			if( !_this.utilService.isEmpty(response.commentsContainerAll)){ // check comments shouldn't be empty
				scope.commentsContainerAll = response.commentsContainerAll;
				if(_this.utilService.isEmpty(scope.commentsContainerAll[1])){ // If it's only one comment (i.e object type) convert it as array type.
					scope.commentsContainerAll = [scope.commentsContainerAll];
				}
				
				scope.EachTaskpageNum=[];
				for(var i=0;i<scope.commentsContainerAll.length;i++){
					scope.EachTaskpageNum.push(1);
				    if(_this.utilService.isEmpty(scope.commentsContainerAll[i].comments[1])){
				    	scope.commentsContainerAll[i].comments = [scope.commentsContainerAll[i].comments];
				    }
				    for(var j=0; j<scope.commentsContainerAll[i].comments.length ;j++){
		   				
					    if(!_this.utilService.isEmpty(scope.commentsContainerAll[i].comments[j].attachments) && _this.utilService.isEmpty(scope.commentsContainerAll[i].comments[j].attachments[1])){
					    	scope.commentsContainerAll[i].comments[j].attachments = [scope.commentsContainerAll[i].comments[j].attachments];
					    }
				    }
				}
			}

			// initialize the pageNum For each Comments Container.
			scope.EachContainerpageNum=[];
			if (!_this.utilService.isEmpty(response.commentsContainerAll)) {
				for(var i=0;i<scope.commentsContainerAll.length;i++){
					scope.EachContainerpageNum.push(1);
				}
				
				if(scope.commentsContainerAll.length < scope.noOfContainerPerCall * scope.pageNum){
					scope.showCommentsMoreButton = false;
				}else{
					scope.showCommentsMoreButton = true;
				}
			}else{
				scope.commentsContainerAll = [];
				scope.showCommentsMoreButton = false;
			}
			
			scope.taskCommentsAll = scope.commentsContainerAll; // copy it to the binding object.
			if (_this.utilService.isEmpty(scope.commentsContainerAll) || scope.commentsContainerAll.length == 0) {
				scope.gadgetService.showNoData(PanelConstants.WHN_ACTIVITY_STREAM,MessageConstants.NO_DATA_AVAILABLE);
			} else {
				scope.gadgetService.showNoData(PanelConstants.WHN_ACTIVITY_STREAM,'');
			}
			scope.showLoaderImage = false;
		}, function(response,status,headers,config) {
			scope.showLoaderImage = false;
		},null,null,scope,pathparam);
	},
	
});
/**
 * ActivityStream Service Provider
 * 
 * */

(function (){

	var ActivityStreamServiceProvider = Classes.extend({

		instance: new ActivityStreamService(),
		/**
    	 * Initialize and configure PermissionService
    	 * @return PermissionService
     	*/ 
		$get:['RestServiceProvider','EventBus','$log', 'SharedService','PartialsLoaderService','UtilService', function(RestClient,EventBus,$log, SharedService,PartialsLoaderService,UtilService){
			this.instance.$log = $log;
			this.instance.sharedService = SharedService;
			this.instance.partialsLoaderService = PartialsLoaderService;
			this.instance.restClient = RestClient;
			this.instance.eventBus = EventBus;
			this.instance.utilService = UtilService;
			this.instance.logger = this.instance.$log.getInstance("ActivityStreamService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		}]
	});

	activityStream_0EC66CE3_FFD7_1033_A6B4_1_module
		.provider('BC-ActivityStreamService',ActivityStreamServiceProvider);
}());
