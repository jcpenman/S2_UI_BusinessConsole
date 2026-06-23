
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


/**
 * @author VIT
 */

var ScheduleDelegationModel = angular.module('BC.ScheduleDelegation',['BC.PartialsLoaderService']).directive('scheduledelegation',['PartialsLoaderService',function(PartialsLoaderService){
	return{
		 restrict: 'E, A, C',
		 link: function(scope, element, attrs, controller){
			 var selfScope = scope;
			 var partialsLoaderService = PartialsLoaderService;
			 
 			 element.closest("#viewScheduledDelegationsTab").find("#deleteScheduledDelegationButton").unbind("click").click(function(){	
 				var selfScope = this;
 				var selectedRows = [];
				element.find(":checkbox:checked").each(function(){
						if(jQuery(this).attr("thingid") && jQuery(this).attr("taskTypeid")){
							var obj = {
									"thingID" : jQuery(this).attr("thingid"),
									"taskTypeID" : jQuery(this).attr("taskTypeid")
							};
							selectedRows.push(obj);
						}
				});
				if(selectedRows.length > 0){			
					var dialogMessage = "Do you want to delete scheduled delegation?"
					partialsLoaderService.launchConfirmDialog(dialogMessage, selfScope.deleteScheduledDelegation,null, selectedRows);
				}
				
			 }.bind(selfScope));
 			 
 			 
 			 element.closest("#select-deselect-all").find("#schedule-delegation-select-all").unbind("click").click(function(){
 				jQuery(this).closest("#select-deselect-all").find("#list-group-item input").each(function(){
						jQuery(this).prop("checked",true);
					})
			}); 			 

 			 element.closest("#select-deselect-all").find("#schedule-delegation-deselect-all").unbind("click").click(function(){
  				jQuery(this).closest("#select-deselect-all").find("#list-group-item input").each(function(){
 						jQuery(this).prop("checked",false);
 					})
 			});  			 
			 
		 }
	}
}]);

ScheduleDelegationModel.directive('scheduledelegationpagination', ['EventBus',function(EventBus){
	return {
		restrict: 'E, A, C',
		link : function(scope, element, attr, controller){

	    	  var eventBus = EventBus;
	    	  
	    	  eventBus.addEventListener(EventConstants.UPDATE_SHEDULE_DELEGATION_TABLE, function(eventType,payload,source){
					  	   		element.paginate({
									total : scope.pagination.total,
									pageSize : scope.pagination.pageSize,
									onSelectPage : scope.sdpagination,
									currentPageNumber:scope.pagination.currentPageNumber,
									paginationSource:" "
									
								});
	    	  		});

			}
	}	
}]);