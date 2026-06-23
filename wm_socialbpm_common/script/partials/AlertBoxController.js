
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var AlertBoxController = BaseController.extend({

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
	    	 var alertBoxInstance = this;
	    	 
	    	 this.$scope.closeAlertBox = function(){
	    		 if(alertBoxInstance.$scope.partialsLoaderService.alertModalInstance &&
	    				 alertBoxInstance.$scope.partialsLoaderService.alertModalInstance.payload &&
	    				 alertBoxInstance.$scope.partialsLoaderService.alertModalInstance.payload.OkCallback){
	    			 alertBoxInstance.$scope.partialsLoaderService.alertModalInstance.payload.OkCallback(alertBoxInstance.$scope.partialsLoaderService.alertModalInstance.payload.params);
	    		 }
	    		 alertBoxInstance.$scope.partialsLoaderService.closeAlertBox();
	    	 }
	    	 
	     }catch(exception){
	  	   console.error("Exception in defineScope block of Alert Box Controller: "+exception);
	     }  
	 },
});
AlertBoxController.$inject = [ '$scope','EventBus','RestServiceProvider','SharedService','PartialsLoaderService'];