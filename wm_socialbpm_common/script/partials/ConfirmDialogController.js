
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ConfirmDialogController = BaseController.extend({

	$scope : null,
	eventBus:null,
	restClient:null,
	

	/**
	 * Initialize Controller
	 *
	 * @param $scope:current controller scope
	 * @param EventBus: Global Event Bus
	 */
	init : function(scope,eventBus,restClient,SharedService,PartialsLoaderService) {
		 /*
         * Initialize the BaseController with the $scope, eventBus and restClient object 
         */
		this._super(scope,eventBus,restClient);
		this.$scope.sharedService = SharedService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
	},
	
	defineListeners:function(){
        this._super();
	},
 
	 destroy : function(event) {
		   
	 },
 
	 _handleEvents:function(eventType,payload,context){
	        
	 },
 
	 defineScope : function() {
	     try{
	    	 var confirmDialogInstance = this;
	    	 
	    	 this.$scope.executeOKCallback = function(){
	    		 if(confirmDialogInstance.$scope.partialsLoaderService.confirmDialogModalInstance.okClickCallback){
	    			 confirmDialogInstance.$scope.partialsLoaderService.confirmDialogModalInstance.okClickCallback(confirmDialogInstance.$scope.partialsLoaderService.confirmDialogModalInstance.params,
	    					 confirmDialogInstance.$scope.partialsLoaderService.confirmDialogModalInstance.context); 
	    		 }
	    		 confirmDialogInstance.$scope.partialsLoaderService.closeConfirmDialog(true);
	    	 };
	    	 
	     }catch(exception){
	  	   console.error("Exception in defineScope block of Confirm Dialog Controller: "+exception);
	     }  
	 },
});
ConfirmDialogController.$inject = [ '$scope','EventBus','RestServiceProvider','SharedService','PartialsLoaderService'];