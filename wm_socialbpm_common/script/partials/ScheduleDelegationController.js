//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author VIT
 */
var ScheduleDelegationController = BaseController.extend({

			$scope : null,
			eventBus : null,
			restClient : null,

			/**
			 * Initialize Controller
			 * 
			 * @param $scope:current
			 *            controller scope
			 * @param EventBus:
			 *            Global Event Bus
			 */
			init : function(scope, eventBus, restClient, SharedService,	PartialsLoaderService, UtilService, PeoplePickerService, LocalizationService) {
				/*
				 * Initialize the BaseController with the $scope, eventBus and
				 * restClient object
				 */
				this._super(scope, eventBus, restClient);
				this.$scope.sharedService = SharedService;
				this.$scope.partialsLoaderService = PartialsLoaderService;
				this.$scope.utilService = UtilService;
				this.$scope.peoplePickerService = PeoplePickerService;
				this.$scope.localizationService = LocalizationService;

				this.$scope.i18n = LocalizationService.dictionary;

				this.$scope.fromUser = " ";
				this.$scope.toUser = " ";
				this.$scope.source = PartialsLoaderService.scheduleDelegationModalInstance.source;
				this.$scope.taskTypeID = PartialsLoaderService.scheduleDelegationModalInstance.taskTypeID;
				this.$scope.pagination = {};
				this.$scope.lastPageSize = 10;
				this.$scope.instance = "ScheduleDelegationController";

				if (this.$scope.source == "TLM_INBOX") {
					this.$scope.fromUser = this.$scope.sharedService
							.getCurrentUser();
					if (this.$scope.taskTypeID == "defaultInbox")
						this.$scope.selectedTaskTypeID = "";
				}
				
				this.$scope.loadTaskTypes();

			},

			defineListeners : function() {
				this._super();
				this.eventBus.addEventListener(EventConstants.UPDATE_DATE_RANGE, this._handleEvents.bind(this));
			},

			destroy : function(event) {
				this.eventBus.removeEventListener(EventConstants.UPDATE_DATE_RANGE, this._handleEvents.bind(this));
			},

			_handleEvents : function(eventType, payload, context) {
				var _this = this;
				switch (eventType) {
				case EventConstants.UPDATE_DATE_RANGE:
					_this.$scope.fromDate = payload.startDate;
					_this.$scope.endDate = payload.endDate;
					break;
				}
			},

			defineScope : function() {
				try {

					var _this = this;

					/**
					 * Create a new template
					 */

					var peoplePickerTemplateURL = "/socialBPMCommon/pages/base/peoplePickerPartials.html";

							this.$scope.launchBCPeoplePicker = function(user) {
								_this.$scope.peoplePickerService.launchBCPeoplePicker(peoplePickerTemplateURL, "","SCHEDULE_DELEGATE",_this.$scope, "",
												function(list) {
													_this.$scope[user] = list;
													if( _this.$scope[user].length >  1 ){
														var ctr = jQuery("#"+user+"Ctr");
														ctr = ctr.removeClass("hint--always hint--top hint--error");
														ctr.attr("data-hint", "");
														ctr.addClass("hint--always hint--top hint--error");
														ctr.attr("data-hint", _this.$scope.i18n.SBPCORI1159);
														return;
													} else {
														var ctr = jQuery("#"+user+"Ctr");
														ctr = ctr.removeClass("hint--always hint--top hint--error");
														ctr.attr("data-hint", "");
														ctr.removeAttr("data-hint");
													}
												});
							},

							/**
							 * Cancel the save dialog.
							 */
					this.$scope.closeScheduleDelegationModalInstance = function() {
						_this.$scope.partialsLoaderService.closeScheduleDelegationModalInstance();
					};

					this.$scope.updateTaskTypeID = function(value) {
						_this.$scope.selectedTaskTypeID = value;
						var ctr = jQuery("#selectTaskTypeCtr");
						ctr = ctr.removeClass("hint--always hint--top hint--error");
						ctr.attr("data-hint", "");
						ctr.removeAttr("data-hint");
					};

					this.$scope.createScheduleDelegation = function() {

						if (_this.$scope.fromUser == " ") {
							var ctr = jQuery("#fromUserCtr");
							ctr.addClass("hint--always hint--top hint--error");
							ctr.attr("data-hint", _this.$scope.i18n.SBPCORI1116);
							return;
						}
						if (_this.$scope.toUser == " ") {
							var ctr = jQuery("#toUserCtr");
							ctr.addClass("hint--always hint--top hint--error");
							ctr.attr("data-hint", _this.$scope.i18n.SBPCORI1117);
							return;
						}

						var payload = {
							"taskTypeID" : _this.$scope.partialsLoaderService.scheduleDelegationModalInstance.taskTypeID,
							"sourceUserID" : _this.$scope.fromUser,
							"targetUserID" : _this.$scope.toUser,
							"startDate" : _this.$scope.fromDate.locale("en").format("MM/DD/YYYY h:mm:ss A"),
							"endDate" : _this.$scope.endDate.locale("en").format("MM/DD/YYYY h:mm:ss A")
						}

						if (payload.taskTypeID == "defaultInbox") {
							payload.taskTypeID = _this.$scope.selectedTaskTypeID;
							if (payload.taskTypeID == "") {
								var ctr = jQuery("#selectTaskTypeCtr");
								ctr.addClass("hint--always hint--top hint--error");
								ctr.attr("data-hint", _this.$scope.i18n.SBPCORI1118);
								return;
							} else {
								var ctr = jQuery("#selectTaskTypeCtr");
								ctr = ctr.removeClass("hint--always hint--top hint--error");
								ctr.attr("data-hint", "");
								ctr.removeAttr("data-hint");
							}
						}

						_this.$scope.restClient.invoke(REST_URLS.CREATE_SCHEDULE_DELEGATION,
										function(response, status, headers,config, scope) {
											_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,_this.$scope.i18n.SBPCORI1119);
										},
										function(response, status, headers,config, scope) {
											_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,
															{
																"message" : response,
																"source" : _this.$scope.instance
															});
										}, "", payload);
					};

					this.$scope.getDelegations = function() {
						var taskTypeId = _this.$scope.partialsLoaderService.scheduleDelegationModalInstance.taskTypeID;

						var queryParameters = [];
						if (_this.$scope.source != "TLM_INBOX") { // For WHN
																	// and
																	// WorkSream
																	// gadget
							queryParameters.push({
								"name" : "taskTypeId",
								"value" : taskTypeId
							});
							queryParameters.push({
								"name" : "isInbox",
								"value" : false
							});
						} else { // For OOB Inbox and Inbox Gadget
							if (taskTypeId != "defaultInbox") { // For Custom
																// Inbox
								queryParameters.push({
									"name" : "taskTypeId",
									"value" : taskTypeId
								});
								queryParameters.push({
									"name" : "isInbox",
									"value" : true
								});
							} else { // For My inbox Social
								queryParameters.push({
									"name" : "isInbox",
									"value" : true
								});
							}
						}

						_this.$scope.restClient.invoke(REST_URLS.GET_SCHEDULE_DELEGATION,
										function(response, status, headers,config, scope) {
											if (response.delegatetasks) {
												if (response.delegatetasks.length > 0) {
													_this.$scope.scheduledDelegationsBuffer = response.delegatetasks;
													_this.$scope.pagination.scheduledDelegations = _this.$scope.scheduledDelegationsBuffer
															.slice(0, 10);
													_this.$scope.pagination.total = _this.$scope.scheduledDelegationsBuffer.length;
													_this.$scope.pagination.pageSize = 10;
													_this.$scope.pagination.currentPageNumber = 1;

													_this.$scope.eventBus.fireEvent(EventConstants.UPDATE_SHEDULE_DELEGATION_TABLE);

												} else {
													_this.$scope.pagination.scheduledDelegations = [ response.delegatetasks ];
												}
											} else {
												_this.$scope.pagination.scheduledDelegations = [];
											}
											
											var tempArray = _this.$scope.pagination.scheduledDelegations;
											for(var i = 0 ; i < tempArray.length ; i++){
												var delegation = tempArray[i];
												if(_this.$scope.utilService.isEmpty(_this.$scope.taskTypes[delegation.taskTypeID])){
													_this.$scope.pagination.scheduledDelegations.splice(i,1);
												}
											}

										},
										function(response, status, headers,config, scope) {
											_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message" : response,"source" : _this.$scope.instance});
										}, queryParameters, "", "", null);

					};

					this.$scope.lastPageSize = 10;
					this.$scope.sdpagination = function(pageNumber, pageSize,
							paginationSource) {
						if (pageSize != _this.$scope.lastPageSize) {
							lastPageSize = pageSize;
							pageNumber = 1;
						}

						_this.$scope.pagination.pageSize = pageSize;
						_this.$scope.pagination.currentPageNumber = pageNumber;

						var beginIndex = (pageNumber - 1) * pageSize;
						var lastIndex = (pageSize * pageNumber) - 1;

						_this.$scope.$apply(function() {
									_this.$scope.pagination.scheduledDelegations = _this.$scope.scheduledDelegationsBuffer.slice(beginIndex, lastIndex);
								})

						_this.$scope.eventBus.fireEvent(EventConstants.UPDATE_SHEDULE_DELEGATION_TABLE);

					};

					this.$scope.deleteScheduledDelegation = function(selectedRows) {
						var taskTypeId = _this.$scope.partialsLoaderService.scheduleDelegationModalInstance.taskTypeID;

						for (var i = 0; i < selectedRows.length; i++) {
							var payload = {
								"taskTypeID" : selectedRows[i].taskTypeID,
								"thingID" : selectedRows[i].thingID
							}

							_this.$scope.restClient.invoke(REST_URLS.DELETE_SCHEDULE_DELEGATION,
											function(response, status, headers,config, scope) {

											},
											function(response, status, headers,config, scope) {
												_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,
																{
																	"message" : response,
																	"source" : _this.$scope.instance
																});
												return;
											}, "", payload);

						}

						_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,_this.$scope.i18n.SBPCORI1120);
						_this.$scope.closeScheduleDelegationModalInstance();
					};

					this.$scope.loadTaskTypes = function() {
						_this.restClient
								.invoke(
										REST_URLS.TASK_INBOX_GET,
										function(response, status, headers,
												config) {
											delete response.defaultInbox;
											_this.$scope.taskTypes = response;
											_this.$scope.taskTypesKeys = Object.keys(response);
											_this.$scope.taskTypesValues = Object.values(response);

										},
										function(response, status, headers,config) {
											_this.eventBus.fireEvent(NotificationConstants.ERROR,
															{
																"message" : MessageConstants.RESTCALL_ERROR
																		+ REST_URLS.TASK_INBOX_GET.url,
																"source" : _this.$scope.instance
															});
										});
					};

				} catch (exception) {
					console.error("Exception in defineScope block of Schedule Delegation Controller: "+ exception);
				}
			},
		});
ScheduleDelegationController.$inject = [ '$scope', 'EventBus',
		'RestServiceProvider', 'SharedService', 'PartialsLoaderService',
		'UtilService', 'PeoplePickerService', 'LocalizationService' ];