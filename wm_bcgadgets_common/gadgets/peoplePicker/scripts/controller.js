// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* peoplePicker
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_Controller = BaseController.extend({
       /**  Object to define the REST URLs to connect to
       */
       URLS:{ 
              REST_URL_GET:{url: 'http://localhost:8585/rest',method:'GET', isArray:true},
              PROCESS_TYPES_GET:{url: '/rest/rs/monitor/process/model',method:'GET', isArray:true},
              GET_ALL_DIRECTORIES : REST_URLS.GET_ALL_DIRECTORIES,
              SEARCH_PRINCIPAL : REST_URLS.SEARCH_PRINCIPAL
       },
       
       EVENTS:{
    	   	"PEOPLE_PICKER_SEARCH" : "PEOPLE_PICKER_SEARCH",
       },
       
       	PEOPLE_PICKER_CONSTANTS : {
       		SELECTED_PICKLIST_USER 	: "USERS",
       		SELECTED_PICKLIST_GROUP : "GROUPS",
       		SELECTED_PICKLIST_ROLE 	: "ROLES",
       	},
       	
       
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,log,config,UtilService,LocalizationService,PeoplePickerService) {
	       try{
	              /**
	              * Initialize the BaseController with the $scope, eventBus and restClient object 
	              */
	              this._super($scope,eventBus,restClient);
	              this.$scope.config 						= config;
	              this.$scope.restClient 					= restClient;
	              this.$scope.eventBus 						= eventBus;
	              this.$scope.utilService 					= UtilService;
	              this.$scope.peoplePickerService 			= PeoplePickerService;
	              this.$scope.URLS 							= this.URLS;
	              this.$scope.EVENTS						= this.EVENTS;
	              this.$scope.PEOPLE_PICKER_CONSTANTS 		= this.PEOPLE_PICKER_CONSTANTS;
	                           
	              this.$scope.selectedPicklist 				= this.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_USER;
	              this.$scope.disableAddButton 				= true;
	              this.$scope.disableRemoveButton 			= true;
	              this.$scope.disableGroupAndRoles 			= false;
	              
	              if(this.$scope.peoplePickerService.varArgs && this.$scope.utilService.isFalse(this.$scope.peoplePickerService.varArgs.multiselect)){
	            	  this.$scope.config.params.multiselect = false;
	              }
	              
	              if(this.$scope.peoplePickerService.peoplePickerModalInstance.peoplePickerLaunchType == this.$scope.peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.ACCEPT_FOR || 
	            		  this.$scope.peoplePickerService.peoplePickerModalInstance.peoplePickerLaunchType == this.$scope.peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.DELEGATE ||
	            		  this.$scope.peoplePickerService.peoplePickerModalInstance.peoplePickerLaunchType == "SCHEDULE_DELEGATE" || 
	            		  (this.$scope.peoplePickerService.varArgs && this.$scope.utilService.isTrue(this.$scope.peoplePickerService.varArgs.showOnlyUsers))){
	            	  this.$scope.disableGroupAndRoles  = true;
	              }
	          	  this.$scope.$on("localizeResourcesUpdated", function(event,object){
	          		  $scope.config.geti18n = function() { return LocalizationService.dictionary; };
	          	  });
	    		
	    		if(LocalizationService.dictionary){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		}
	    		DEFAULT_DIRECTORY_COMPONENT = {"componentName":this.$scope.config.geti18n().SBPCORI1183, "dbID":""};
	    		this.$scope.getDirectories();
	            this.$scope.selectedDirectory= DEFAULT_DIRECTORY_COMPONENT;
	              
	              this.$scope.instance = "peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_Controller";
	              
	        }catch(exception){
	        	console.error("Gadget Exception in init block of peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_Controller: "+exception);
	        }
              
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
	    	   var _this = this;
	    	   
	    	   this.$scope.cachePeoplePickerSelection = function(data){
	    		   if(!_this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist]){
	    			   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist] = {};
	    		   }
	    		   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].pickList = _this.$scope.selectedPicklist;
	    		   if(data){
	    			   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].data = data;
	    		   }
	    		   
	    		   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].principalSearchList = _this.$scope.principalSearchList;
    			   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].selectedPrincipalSearchList = _this.$scope.selectedPrincipalSearchList;
	    		   _this.$scope.cacheSelectionStatus(_this.$scope.selectedPicklist);
	    	   };
	    	   
	    	   this.$scope.updateCachedPeoplePickerSelection = function(selectedValue){
	    		   if(_this.$scope.peoplePickerService.cachedQuery[selectedValue]){
		    		   _this.$scope.selectedPrincipalSearchList = _this.$scope.peoplePickerService.cachedQuery[selectedValue].selectedPrincipalSearchList
		    		   _this.$scope.principalSearchList = _this.$scope.peoplePickerService.cachedQuery[selectedValue].principalSearchList;
	
	    			   _this.$scope.paginationLocked = _this.$scope.peoplePickerService.cachedQuery[selectedValue].paginationLocked;
	    			   
	    			   if(_this.$scope.peoplePickerService.cachedQuery[selectedValue].data){
	    				   _this.$scope.peoplePickerSearchText = _this.$scope.peoplePickerService.cachedQuery[selectedValue].data.keyWordSearch;
	    				   _this.$scope.selectedDirectory = _this.$scope.getDirectoryInfoByDBID(_this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].data.dbId);
	    			   }else{
	    				   _this.$scope.peoplePickerSearchText = "";
	    				   _this.$scope.selectedDirectory = DEFAULT_DIRECTORY_COMPONENT;
	    			   }
	    			   
	    			   if(!_this.$scope.principalSearchList){
	    				   _this.$scope.principalSearchList = [];
	    			   }
	    			   if(!_this.$scope.selectedPrincipalSearchList){
	    				   _this.$scope.selectedPrincipalSearchList = [];
	    			   }
	    			   
	    		   }
	    		   
	    	   };
	    	   
	    	   this.$scope.getDirectoryInfoByDBID = function(dbID){
	    		   if(_this.$scope.utilService.isEmpty(dbID) || !(_this.$scope.directories && _this.$scope.directories.length>0)){ // return default directory if it's empty
	    			   return DEFAULT_DIRECTORY_COMPONENT;
	    		   }else{
	    			   var selectedDirectory = _this.$scope.directories.filter(function(directory){
		    				 if(directory.dbID == dbID){
		    					 return directory; 
		    				 }
		    			 });
	    			   return selectedDirectory.length > 0 ? selectedDirectory[0] : DEFAULT_DIRECTORY_COMPONENT;
	    		   }
	    	   };
	    	   
	    	   this.$scope.peoplePickerGroupSelection = function(selectedValue){
	    		   
	    		   _this.$scope.cachePeoplePickerSelection(); // data is cached during search.
	    		   if(selectedValue == _this.$scope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_ROLE){
	    			   _this.$scope.selectedDirectory = _this.$scope.getSystemDirectory();
	    		   }
	    		   if(_this.$scope.selectedPicklist != selectedValue){
	    			   _this.$scope.selectedPrincipalSearchList = null;
	    			   _this.$scope.principalSearchList = null;
	    		   }
	    		   _this.$scope.selectedPicklist = selectedValue;
	    		   
	    		   _this.$scope.updateCachedPeoplePickerSelection(selectedValue);
	    	   };
	    	   
	    	   /**
	    	    * Get the MWS system directory information. 
	    	    */
	    	   this.$scope.getSystemDirectory = function(){
	    		 if(_this.$scope.directories && _this.$scope.directories.length>0){
	    			 var systemDirectory = _this.$scope.directories.filter(function(directory){
	    				 if(directory.componentName == "system"){
	    					 return directory; 
	    				 }
	    			 });
	    			 
	    			 return systemDirectory.length > 0 ? systemDirectory[0] : DEFAULT_DIRECTORY_COMPONENT;
	    		 }  
	    	   };
	    	   
	    	   /**
	    	    * Get All the directory list.
	    	    */
	    	   this.$scope.getDirectories = function(){
	    		   _this.$scope.restClient.invoke(_this.$scope.URLS.GET_ALL_DIRECTORIES,function(response,status,headers,config){
	    			   if(response && response.directories){
	    				   _this.$scope.directories = _this.$scope.utilService.convertObjectToArray(response.directories);
	    			   }else{
	    				   _this.$scope.directories = [];
	    			   }
	    			   _this.$scope.directories.splice(0,0,DEFAULT_DIRECTORY_COMPONENT);
	    		   },function(response,status,headers,config){
	    			   var message = MessageConstants.RESTCALL_ERROR + _this.$scope.URLS.GET_ALL_DIRECTORIES.url;
	    			   if(response && response.message){
	    				   message = response.message;
	    			   }
	    			   _this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":message,"source":_this.$scope.instance});
	    		   });
	    	   };
	    	   
	    	   /**
	    	    * Setter method for selected directory
	    	    */
	    	   this.$scope.setSelectedDirectory = function(directory){
	    		   _this.$scope.selectedDirectory = directory;
	    	   };
	    	   
	    	  
	    	   /**
	    	    * Search Principals 
	    	    * @param directory ID: directory to search for
	    	    * @param keyword search : principal keywords
	    	    * @param principal type : PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_USER | PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_group | PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_ROLE
	    	    */
	    	   this.$scope.searchPrincipals = function(directoryID,keywordSearch,principalType,pageNumber,pageSize,isPagination){
	    		  var data = {"dbId":directoryID,"keyWordSearch":keywordSearch,"principalType":principalType,"pageNumber":pageNumber,"pageSize":pageSize};
	    		  var _isPagination = isPagination;
	    		  
	    		   _this.$scope.cachePeoplePickerSelection(data);
	    		   _this.$scope.restClient.invoke(_this.$scope.URLS.SEARCH_PRINCIPAL,function(response,status,headers,config){

	    			   // once response came unlock the pagination.
	    			   _this.$scope.paginationLocked = false;
	    			   
	    			   if(!_isPagination){ // if there is no pagination clear the list.
	    				   _this.$scope.principalSearchList = [];
	    				   //_this.$scope.selectedPrincipalSearchList = [];
	    			   }
	    			   if(response && (response.users || response.groups || response.roles)){
	    				   if(data.principalType == _this.$scope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_USER){
	    					   _this.$scope.principalSearchList =  _this.$scope.principalSearchList.concat(_this.$scope.utilService.convertObjectToArray(response.users));
	    				   }else if(data.principalType == _this.$scope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_GROUP){
	    					   _this.$scope.principalSearchList = _this.$scope.principalSearchList.concat(_this.$scope.utilService.convertObjectToArray(response.groups));
	    				   }else if(data.principalType == _this.$scope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_ROLE){
	    					   _this.$scope.principalSearchList = _this.$scope.principalSearchList.concat(_this.$scope.utilService.convertObjectToArray(response.roles));
	    				   }
	    				   if(!_this.$scope.principalSearchList){
	    					   _this.$scope.principalSearchList = [];
	    				   }
	    				   //if(!_isPagination){ // In case of new request clear the selected list.
	    					//   _this.$scope.selectedPrincipalSearchList = [];
	    				   //}
	    			   }else{
	    				   // If there is no response means lock the pagination.
	    				   _this.$scope.paginationLocked = true;
	    				   if(!_isPagination){ //In case of new request clear the selected and new list.
	    					   _this.$scope.principalSearchList = [];
	    					   //_this.$scope.selectedPrincipalSearchList = [];
	    				   }
	    			   }
	    			   _this.$scope.peoplePickerService.cachedQuery[_this.$scope.selectedPicklist].paginationLocked = _this.$scope.paginationLocked;
	    		   },function(response,status,headers,config,params){
	    			   var message = MessageConstants.RESTCALL_ERROR + _this.$scope.URLS.SEARCH_PRINCIPAL.url;
	    			   if(response && response.message){
	    				   message = response.message;
	    			   }
	    			   _this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":message,"source":_this.$scope.instance});
	    		   },"",data);
	    	   };
	    	   
	       }catch(exception){
	    	   console.error("Gadget Exception in defineScope block of peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','UtilService','LocalizationService','PeoplePickerService'];

