// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var EmailController = BaseController.extend({

	$scope : null,
	eventBus:null,
	restClient:null,

	/**
	 * Initialize Controller
	 *
	 * @param $scope:current controller scope
	 * @param EventBus: Global Event Bus
	 */
	init : function(scope,eventBus,restClient,routeParams,LocalizationService,SharedService,PartialsLoaderService) {
		
		 /*
         * Initialize the BaseController with the $scope, eventBus and restClient object 
         */
		this._super(scope,eventBus,restClient);
		this.$scope.routeParams = routeParams;
		this.$scope.sharedService = SharedService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
		
		this.$scope.instance = "EmailController";
		var _this = this;
		
		this.$scope.emailCaseAttachment ={};
		
		this.$scope.emailTo = "";
		this.$scope.subject ="";
		this.$scope.message ="";
		
		this.$scope.$on("localizeResourcesUpdated", function(event,object){
			_this.$scope.i18n = LocalizationService.dictionary;
		});
		
		if(LocalizationService.dictionary){
			this.$scope.i18n = LocalizationService.dictionary;
		}
		
		
		
		scope.sendCaseMail = function(){
			if(scope.emailCaseAttachment.file==undefined){
			var dialogMessage = "";
			var mailData={};
    		mailData.ids =jQuery("#emailTo").val();
    		mailData.emailMesageBody = jQuery("#message").val();
    		mailData.emailSubject = jQuery("#subject").val();
    		var jsonData = {
    				"subject":mailData.emailSubject,
    				"toAddress":mailData.ids,
    				"description":mailData.emailMesageBody,
    				"visibleToCustomer":"0",
    				"sendEmail":"1"
    		};
    		var relatedTo = {};
    		if (scope.routeParams.subType === undefined
					|| scope.routeParams.subType === null) {
			relatedTo["content"] = scope.routeParams.instanceId;
			relatedTo["typeAttribute"] = scope.routeParams.caseTypeId;
    		}else{
				relatedTo["typeAttribute"] = "tasks";
				relatedTo["content"] = scope.routeParams.subTypeId;
			
    		}
			jsonData["relatedTo"] = relatedTo;

    		if (typeof mailData.ids == undefined || mailData.ids.trim()=="") {
    			jQuery("#emailTo-text").attr("data-hint", VALIDATION_ERR_MSG_CONSTANTS.EMAIL_ERR);

    		}
    		else
    			{
    			  jQuery("#emailTo-text").removeAttr("data-hint");
    			  if ((typeof mailData.emailSubject == undefined || mailData.emailSubject.trim()=="") || (typeof mailData.emailMesageBody == undefined || mailData.emailMesageBody.trim()=="") )
		    		{
    				   
    				   if(typeof mailData.emailSubject == undefined || mailData.emailSubject.trim()=="")
    					   {
    					   dialogMessage = MessageConstants.SEND_EMAIL_WITHOUT_SUB;
    					   }
    				   else
    					   {
    					   dialogMessage = MessageConstants.SEND_EMAIL_WITHOUT_MSG;
    					   }
		    			
						scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
							scope.restClient.invoke(REST_URLS.SEND_CASE_MAIL,function(response,status,headers,config,$scope){
								if(response && response.jsonResponse && response.jsonResponse == "OK"){
	    	    					scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
	    	    					scope.eventBus.fireEvent(EventConstants.CLOSE_EMAIL);
	    	    					scope.closeEmailModal();
			    				}else{
			    					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.FAIL_MAILSENT,"source":scope.instance});
	    	    					scope.closeEmailModal();
			    				}
								},function(response,status, headers, config,$scope) {
								scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_CASE_MAIL.url + MessageConstants.VERIFY_EMAILID,"source":scope.instance});
								scope.closeEmailModal();
								
								},null,jsonData,"");
						});
		    		}
    			  else
    				  {
    				  		scope.restClient.invoke(REST_URLS.SEND_CASE_MAIL,function(response,status,headers,config,$scope){
	    				  		if(response && response.jsonResponse && response.jsonResponse == "OK"){
	    	    					scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
	    	    					scope.eventBus.fireEvent(EventConstants.CLOSE_EMAIL);
	    	    					scope.closeEmailModal();
	    	    				}else{
	    	    					scope.eventBus.fireEvent(NotificationConstants.ERROR,  {"message":MessageConstants.FAIL_MAILSENT,"source":scope.instance});
	    	    					scope.closeEmailModal();
	    	    				}
    					     },function(response,status, headers, config,$scope) {
    						 scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_CASE_MAIL.url + MessageConstants.VERIFY_EMAILID,"source":scope.instance});
    						 scope.closeEmailModal();
    						 
    					},null,jsonData,"");
    				  }


    			}
			}else{
				var reader = new FileReader();
				var file =scope.emailCaseAttachment.file;
				reader.readAsBinaryString(file);

				reader.onload = function(){
					var binaryData = reader.result;
					var encodedData = btoa(binaryData);
				
				var dialogMessage = "";
				var mailData={};
	    		mailData.ids =jQuery("#emailTo").val();
	    		mailData.emailMesageBody = jQuery("#message").val();
	    		mailData.emailSubject = jQuery("#subject").val();
	    		var jsonData = {
	    				"subject":mailData.emailSubject,
	    				"toAddress":mailData.ids,
	    				"description":mailData.emailMesageBody,
	    				"visibleToCustomer":"0",
	    				"sendEmail":"1",
	    				"title":file.name,
	    				"fileField":file.name,
	    				"base64FileData":encodedData
	    				
	    		};
	    		var relatedTo = {};
	    		if (scope.routeParams.subType === undefined
						|| scope.routeParams.subType === null) {
				relatedTo["content"] = scope.routeParams.instanceId;
				relatedTo["typeAttribute"] = scope.routeParams.caseTypeId;
	    		}else{
					relatedTo["typeAttribute"] = "tasks";
					relatedTo["content"] = scope.routeParams.subTypeId;
				
	    		}
				jsonData["relatedTo"] = relatedTo;

	    		if (typeof mailData.ids == undefined || mailData.ids.trim()=="") {
	    			jQuery("#emailTo-text").attr("data-hint", VALIDATION_ERR_MSG_CONSTANTS.EMAIL_ERR);

	    		}
	    		else
	    			{
	    			  jQuery("#emailTo-text").removeAttr("data-hint");
	    			  if ((typeof mailData.emailSubject == undefined || mailData.emailSubject.trim()=="") || (typeof mailData.emailMesageBody == undefined || mailData.emailMesageBody.trim()=="") )
			    		{
			    			dialogMessage=MessageConstants.SEND_EMAIL_WITHOUT_MSG;
							scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
								scope.restClient.invoke(REST_URLS.SEND_CASE_MAIL_ATTACHMENT,function(response,status,headers,config,$scope){
				    				if(response && response.jsonResponse && response.jsonResponse == "OK"){
				    					scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
				    					scope.emailCaseAttachment.file=undefined;
				    					scope.eventBus.fireEvent(EventConstants.CLOSE_EMAIL);
				    					scope.closeEmailModal();
				    				}else{
				    					 scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.FAIL_MAILSENT,"source":scope.instance});
					    					scope.closeEmailModal();
					    			}
									},function(response,status, headers, config,$scope) {
									scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_CASE_MAIL_ATTACHMENT.url + MessageConstants.VERIFY_EMAILID,"source":scope.instance});
									scope.closeEmailModal();
									
									},null,jsonData,"");
							});
			    		}
	    			  else
	    				  {
	    				  		scope.restClient.invoke(REST_URLS.SEND_CASE_MAIL_ATTACHMENT,function(response,status,headers,config,$scope){
		    				  		if(response && response.jsonResponse && response.jsonResponse == "OK"){
		    	    					scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
		    	    					 scope.emailCaseAttachment.file=undefined;
		    	    					 scope.eventBus.fireEvent(EventConstants.CLOSE_EMAIL);
		    	    					  scope.closeEmailModal();
		    	    					  
		    	    				}else{
			    				  		  scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.FAIL_MAILSENT,"source":scope.instance});
			    	    					scope.closeEmailModal();
			    	    			}
	    					     },function(response,status, headers, config,$scope) {
	    						 scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_CASE_MAIL_ATTACHMENT.url + MessageConstants.VERIFY_EMAILID,"source":scope.instance});
	    						 scope.closeEmailModal();
	    						 
	    					},null,jsonData,"");
	    				  }
	    			 

	    			}
			}
				
			}
		};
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
	    	 var emailControllerInstance = this;
	    	 
	    	 /**
	    	  * Initialize the modal dialog during the launch.
	    	  */
	    	 this.$scope.initEmailModal = function(){
	    		 if(emailControllerInstance.$scope.partialsLoaderService.emailModalInstance.payload){
	    			 var payload = emailControllerInstance.$scope.partialsLoaderService.emailModalInstance.payload;
	    			 emailControllerInstance.$scope.emailTo = payload.toIDs;
	    			 emailControllerInstance.$scope.subject = payload.subject;
	    			 emailControllerInstance.$scope.message = payload.message;
	    		 }
	    	 };
	  	   
	    	 /**
	    	  * Close the Email modal dialog 
	    	  */
	    	 this.$scope.closeEmailModal = function(){
	    		 emailControllerInstance.$scope.partialsLoaderService.closeEmailModal();
	    	 };
	    	 
	    	 /**
	    	  * On File Select.
	    	  */
	    	 this.$scope.onFileSelect = function($files){
			    	var file = $files[0];
			    	emailControllerInstance.$scope.emailCaseAttachment.file=file;
			};
			
			/**
			 * Send email for tasks / process
			 */
			this.$scope.sendMail = function(){
				var dialogMessage = "";
				var mailData={};
	    		mailData.ids = emailControllerInstance.$scope.emailTo;
	    		mailData.emailSubject = emailControllerInstance.$scope.subject;
	    		mailData.emailMesageBody = emailControllerInstance.$scope.message;

	    		var jsonData = {
	    				"ids":mailData.ids,
	    				"emailSubject":mailData.emailSubject,
	    				"emailMesageBody":mailData.emailMesageBody
	    		};

	    		if (typeof mailData.ids == undefined || mailData.ids.trim()=="") {
	    			jQuery("#emailTo-text").attr("data-hint", VALIDATION_ERR_MSG_CONSTANTS.EMAIL_ERR);
	    		}else{
	    			  jQuery("#emailTo-text").removeAttr("data-hint");
	    			  if ((typeof mailData.emailSubject == undefined || mailData.emailSubject.trim()=="") || (typeof mailData.emailMesageBody == undefined || mailData.emailMesageBody.trim()=="")){
			    			dialogMessage=MessageConstants.SEND_EMAIL_WITHOUT_SUBJECT_OR_MSG;
			    			emailControllerInstance.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
								emailControllerInstance.$scope.restClient.invoke(REST_URLS.SEND_MAIL,function(response,status,headers,config,$scope){
				    				if(response && response.Message == "Success"){
				    					emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
				    					emailControllerInstance.$scope.closeEmailModal();
				    				}else{
				    					emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.FAIL_MAILSENT,"source":emailControllerInstance.$scope.instance});
				    					emailControllerInstance.$scope.closeEmailModal();
				    				}
									},function(response,status, headers, config,$scope) {
										emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_MAIL.url + MessageConstants.VERIFY_EMAILID,"source":emailControllerInstance.$scope.instance});
										emailControllerInstance.$scope.closeEmailModal();
									},null,jsonData,"");
							});
			    		}
	    			  else{
	    				  	emailControllerInstance.$scope.restClient.invoke(REST_URLS.SEND_MAIL,function(response,status,headers,config,$scope){
		    				  		if(response.Message && response.Message=="Success"){
		    				  			emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCESS_MAILSENT);
		    				  			emailControllerInstance.$scope.closeEmailModal();
		    	    					
		    	    				}else{
		    	    					emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.FAIL_MAILSENT,"source":emailControllerInstance.$scope.instance});
		    	    					emailControllerInstance.$scope.closeEmailModal();
		    	    				}
	    					     },function(response,status, headers, config,$scope) {
	    					    	 emailControllerInstance.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.SEND_MAIL.url + MessageConstants.VERIFY_EMAILID,"source":emailControllerInstance.$scope.instance});
	    					    	 emailControllerInstance.$scope.closeEmailModal();
	    					},null,jsonData,"");
	    			}
	    		}
			};
	    	 
	     }catch(exception){
	  	   console.error("Exception in defineScope block of Email Controller: "+exception);
	     }  
	 },
});
EmailController.$inject = [ '$scope','EventBus','RestServiceProvider','$routeParams','LocalizationService','SharedService','PartialsLoaderService'];
