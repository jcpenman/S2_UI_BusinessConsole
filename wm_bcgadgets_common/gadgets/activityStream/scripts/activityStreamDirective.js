// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';

activityStream_0EC66CE3_FFD7_1033_A6B4_1_module.directive('activityStreamContainer',function () {
    return {
        restrict: 'E, A, C',
        templateUrl :'/bcgadgetscommon/gadgets/activityStream/views/activityStreamContainer.xhtml',
        link: function (scope, element, attrs, controller) {
        	//
        	jQuery("#post-button").hide();
        	
        	jQuery("#stream_editor").click(function(){
        		jQuery("#post-button").show();
        	});
        }
    };
});

activityStream_0EC66CE3_FFD7_1033_A6B4_1_module.directive('activityStreamContent', ['RestServiceProvider','GadgetService','PartialsLoaderService','BC-ActivityStreamService', function(restClient,GadgetService,PartialsLoaderService,ActivityStreamService){
	return{
		restrict : 'E,A,C',
		templateUrl :'/bcgadgetscommon/gadgets/activityStream/views/activityStreamTaskId.xhtml',
		scope : {
			streamData : "=",
			taskCommentsAll : "="
		},
		link: function(scope,element,attrs,controller){
			var _element = element;
			scope.restClient = restClient;
			scope.gadgetService = GadgetService;
			scope.partialsLoaderService = PartialsLoaderService;
			scope.activityStreamService = ActivityStreamService;
			scope.noDataMesssage = new Object();
			scope.getUserProfilePicURL = function(userId) {
				if (scope.profilePicMap && scope.profilePicMap != null && scope.profilePicMap.userId) {
					scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
				} else {
					scope.profilePicMap = new Array();
					scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
				};
			};
			
			scope.showTooltip = function(message){
				return scope.tooltipMessage = TooltipConstants[message];
			};
			
			scope.goToReply = function(){
				_element.closest(".task-activity-stream-container").find(".stream_text_box").focus();
			};
			
			scope.goToImage = function(userID){
				if(scope.profilePicMap[userID])
					return(scope.profilePicMap[userID] + "?" + new Date());
				else
					return ( REST_URLS.PROFILE_PIC_GET.url + "/" + userID + "?" + new Date());
			};
			
			scope.deleteTaskCommentForGlobalActivityStream = function(scope, restClient,$parentIndex, $index){
				 scope.restClient.invoke(REST_URLS.ACTIVITYSTREAM_COMMENTS_DELETE, function(response,status, headers, config,scope, taskId) {
					scope.taskCommentsAll[$parentIndex].comments.splice($index, 1);
					if(scope.taskCommentsAll[$parentIndex].comments.length == 0){
						scope.taskCommentsAll.splice($parentIndex, 1);
					}
					jQuery("#stream_editor").val("");
					if (scope.taskCommentsAll == undefined || scope.taskCommentsAll.length == 0) {
						scope.showNoData(PanelConstants.WHN_ACTIVITY_STREAM,MessageConstants.NO_DATA_AVAILABLE);
					} else {
						scope.showNoData(PanelConstants.WHN_ACTIVITY_STREAM,'');
					}
				
				},function(error) {
					alert(error);			
				}, "",JSON.stringify(scope.commentToDelete),scope);	
			},
			
			scope.deleteComment = function(taskComment, $parentIndex, $index){
				
				var commentToDelete = {"id":scope.taskCommentsAll[$parentIndex].id,
										"commentsCategory":"task",
									   "additionalProperties": {"commentid":(taskComment.id || taskComment.ID || taskComment.taskId) +""}
									   };
				var taskId = taskComment.taskId;
				scope.taskComment = taskComment;
				scope.taskComment.ID = taskComment.ID;
				scope.taskComment.taskId=taskId;
				scope.commentToDelete = commentToDelete;
				var restClient = this.restClient;
				var dialogMessage = MessageConstants.DELETE_COMMENT_MSG;
				
				scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
					scope.deleteTaskCommentForGlobalActivityStream(scope,restClient,$parentIndex, $index);
				});
				
			};
			
			scope.deleteTaskComment = function($scope, restClient,$parentIndex, $index){
				 scope.restClient.invoke(REST_URLS.TASK_COMMENTS_DELETE, 
							function(response,status, headers, config,scope, taskId) {
								scope.taskCommentsAll[$parentIndex].taskComments.splice($index, 1);
								if(scope.taskCommentsAll[$parentIndex].taskComments.length == 0){
									scope.taskCommentsAll.splice($parentIndex, 1);
								}
								jQuery("#stream_editor").val("");
								if (scope.taskCommentsAll == undefined || scope.taskCommentsAll.length == 0) {
									scope
									.showNoData(
											PanelConstants.WHN_ACTIVITY_STREAM,
											MessageConstants.NO_DATA_AVAILABLE);
								} else {
									scope
									.showNoData(
											PanelConstants.WHN_ACTIVITY_STREAM,
											'');
								}
							}, 
							function(error) {
								alert(error);			
							},
							"",	JSON.stringify(scope.commentToDelete),scope);	
			};
			
			scope.showNoData = function(panel, message) {
				if (typeof message == "undefined") {
					scope.noDataMesssage[panel] = MessageConstants.NO_DATA_AVAILABLE;
				} else {
					scope.noDataMesssage[panel] = message;
				}
			};
			
			
		}
	};
}]);
