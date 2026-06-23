
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


var userId = null;
var ProfileController = BaseController
		.extend({

			restClient : null,
			eventBus : null,
			route : null,
			routeParams : null,

			init : function(scope, RestServiceProvider, EventBus, $routeParams, $log,SharedService,UtilService) {
				this._super(scope, EventBus, RestServiceProvider);
				this.restClient = RestServiceProvider;
				this.eventBus = EventBus;
				this.$scope.scope = this.$scope;
				scope.$log = $log;
                scope.sharedService = SharedService;
                scope.utilService = UtilService;
		   	    scope.instance = "ProfileController";
				scope.logger = scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
				scope.currentTimeMills = new Date();
				
				if(scope.setHomeActive){					
					scope.setHomeActive(false);
				}
				scope.isGroupsAvailable=false;
				scope.isRolesAvailable=false;
				
				if(!scope.currentUser){
					scope.currentUser = scope.sharedService.getCurrentUser();
				}
				
				if($routeParams.userId != undefined){
					this.userId = $routeParams.userId;
				}else{
					this.userId = scope.currentUser;
				}
				
				this.$scope.getUserProfilePicURL(this.userId);
				this.getUserProfile(this.eventBus, this.$scope);
				this.getUserGroups(this.eventBus, this.$scope);
				this.getUserRoles(this.eventBus, this.$scope);
				scope.eventBus = EventBus;
				scope.title = {
					title : ''
				};
				scope.titles = [ {
					value : 'Mr.',
					displayName : 'Mr.'
				}, {
					value : 'Mrs.',
					displayName : 'Mrs.'
				}, {
					value : 'Ms.',
					displayName : 'Ms.'
				}, {
					value : 'Miss.',
					displayName : 'Miss.'
				}, {
					value : 'Dr.',
					displayName : 'Dr.'
				}, {
					value : 'Prof.',
					displayName : 'Prof.'
				}, {
					value : '----.',
					displayName : '----.'
				}, {
					value : 'Other',
					displayName : 'Other'
				} ];

				scope.nameSuffix = {
					suffix : ''
				};
				scope.nameSuffixes = [ {
					value : 'Sr.',
					displayName : 'Sr.'
				}, {
					value : 'Jr.',
					displayName : 'Jr.'
				}, {
					value : 'II.',
					displayName : 'II.'
				}, {
					value : 'III.',
					displayName : 'III.'
				}, {
					value : 'IV.',
					displayName : 'IV.'
				}, {
					value : '----.',
					displayName : '----.'
				}, {
					value : 'Other',
					displayName : 'Other'
				} ];

				scope.locale = {
					locale : 'default'
				};
				scope.locales = LOCALES;

				scope.regionId = {
					region : ' '
				};
				scope.regions = [ 
				 { value: '',   displayName : ''}, 	 
				 { value:"AF",  displayName : 'Afghanistan'},
			     { value:"AL",  displayName : 'Albania'},
			     { value:"DZ",  displayName : 'Algeria'},
			     { value:"AS",  displayName : 'American Samoa'},
			     { value:"AD",  displayName : 'Andorra'},
			     { value:"AO",  displayName : 'Angola'},
			     { value:"AI",  displayName : 'Anguilla'},
			     { value:"AQ",  displayName : 'Antarctica'},
			     { value:"AG",  displayName : 'Antigua and Barbuda'},
			     { value:"AR",  displayName : 'Argentina'},
			     { value:"AM",  displayName : 'Armenia'},
			     { value:"AW",  displayName : 'Aruba'},
			     { value:"AU",  displayName : 'Australia'},
			     { value:"AT",  displayName : 'Austria'},
			     { value:"AZ",  displayName : 'Azerbaijan'},
			     { value:"BS",  displayName : 'Bahamas'},
			     { value:"BH",  displayName : 'Bahrain'},
			     { value:"BD",  displayName : 'Bangladesh'},
			     { value:"BB",  displayName : 'Barbados'},
			     { value:"BY",  displayName : 'Belarus'},
			     { value:"BE",  displayName : 'Belgium'},
			     { value:"BZ",  displayName : 'Belize'},
			     { value:"BJ",  displayName : 'Benin'},
			     { value:"BM",  displayName : 'Bermuda'},
			     { value:"BT",  displayName : 'Bhutan'},
			     { value:"BO",  displayName : 'Bolivia'},
			     { value:"BA",  displayName : 'Bosnia and Herzegovina'},
			     { value:"BW",  displayName : 'Botswana'},
			     { value:"BV",  displayName : 'Bouvet Island'},
			     { value:"BR",  displayName : 'Brazil'},
			     { value:"IO",  displayName : 'British Indian Ocean Territory'},
			     { value:"VG",  displayName : 'British Virgin Islands'},
			     { value:"BN",  displayName : 'Brunei'},
			     { value:"BG",  displayName : 'Bulgaria'},
			     { value:"BF",  displayName : 'Burkina Faso'},
			     { value:"BI",  displayName : 'Burundi'},
			     { value:"KH",  displayName : 'Cambodia'},
			     { value:"CM",  displayName : 'Cameroon'},
			     { value:"CA",  displayName : 'Canada'},
			     { value:"CV",  displayName : 'Cape Verde'},
			     { value:"KY",  displayName : 'Cayman Islands'},
			     { value:"CF",  displayName : 'Central African Republic'},
			     { value:"TD",  displayName : 'Chad'},
			     { value:"CL",  displayName : 'Chile'},
			     { value:"CN",  displayName : 'China'},
			     { value:"CX",  displayName : 'Christmas Island'},
			     { value:"CC",  displayName : 'Cocos [Keeling] Islands'},
			     { value:"CO",  displayName : 'Colombia'},
			     { value:"KM",  displayName : 'Comoros'},
			     { value:"CG",  displayName : 'Congo - Brazzaville'},
			     { value:"CD",  displayName : 'Congo - Kinshasa'},
			     { value:"CK",  displayName : 'Cook Islands'},
			     { value:"CR",  displayName : 'Costa Rica'},
			     { value:"HR",  displayName : 'Croatia'},
			     { value:"CU",  displayName : 'Cuba'},
			     { value:"CY",  displayName : 'Cyprus'},
			     { value:"CZ",  displayName : 'Czech Republic'},
			     { value:"CI",  displayName : 'Côte d’Ivoire'},
			     { value:"DK",  displayName : 'Denmark'},
			     { value:"DJ",  displayName : 'Djibouti'},
			     { value:"DM",  displayName : 'Dominica'},
			     { value:"DO",  displayName : 'Dominican Republic'},
			     { value:"EC",  displayName : 'Ecuador'},
			     { value:"EG",  displayName : 'Egypt'},
			     { value:"SV",  displayName : 'El Salvador'},
			     { value:"GQ",  displayName : 'Equatorial Guinea'},
			     { value:"ER",  displayName : 'Eritrea'},
			     { value:"EE",  displayName : 'Estonia'},
			     { value:"ET",  displayName : 'Ethiopia'},
			     { value:"FK",  displayName : 'Falkland Islands'},
			     { value:"FO",  displayName : 'Faroe Islands'},
			     { value:"FJ",  displayName : 'Fiji'},
			     { value:"FI",  displayName : 'Finland'},
			     { value:"FR",  displayName : 'France'},
			     { value:"GF",  displayName : 'French Guiana'},
			     { value:"PF",  displayName : 'French Polynesia'},
			     { value:"TF",  displayName : 'French Southern Territories'},
			     { value:"GA",  displayName : 'Gabon'},
			     { value:"GM",  displayName : 'Gambia'},
			     { value:"GE",  displayName : 'Georgia'},
			     { value:"DE",  displayName : 'Germany'},
			     { value:"GH",  displayName : 'Ghana'},
			     { value:"GI",  displayName : 'Gibraltar'},
			     { value:"GR",  displayName : 'Greece'},
			     { value:"GL",  displayName : 'Greenland'},
			     { value:"GD",  displayName : 'Grenada'},
			     { value:"GP",  displayName : 'Guadeloupe'},
			     { value:"GU",  displayName : 'Guam'},
			     { value:"GT",  displayName : 'Guatemala'},
			     { value:"GG",  displayName : 'Guernsey'},
			     { value:"GN",  displayName : 'Guinea'},
			     { value:"GW",  displayName : 'Guinea-Bissau'},
			     { value:"GY",  displayName : 'Guyana'},
			     { value:"HT",  displayName : 'Haiti'},
			     { value:"HM",  displayName : 'Heard Island and McDonald Islands'},
			     { value:"HN",  displayName : 'Honduras'},
			     { value:"HK",  displayName : 'Hong Kong SAR China'},
			     { value:"HU",  displayName : 'Hungary'},
			     { value:"IS",  displayName : 'Iceland'},
			     { value:"IN",  displayName : 'India'},
			     { value:"ID",  displayName : 'Indonesia'},
			     { value:"IR",  displayName : 'Iran'},
			     { value:"IQ",  displayName : 'Iraq'},
			     { value:"IE",  displayName : 'Ireland'},
			     { value:"IM",  displayName : 'Isle of Man'},
			     { value:"IL",  displayName : 'Israel'},
			     { value:"IT",  displayName : 'Italy'},
			     { value:"JM",  displayName : 'Jamaica'},
			     { value:"JP",  displayName : 'Japan'},
			     { value:"JE",  displayName : 'Jersey'},
			     { value:"JO",  displayName : 'Jordan'},
			     { value:"KZ",  displayName : 'Kazakhstan'},
			     { value:"KE",  displayName : 'Kenya'},
			     { value:"KI",  displayName : 'Kiribati'},
			     { value:"KW",  displayName : 'Kuwait'},
			     { value:"KG",  displayName : 'Kyrgyzstan'},
			     { value:"LA",  displayName : 'Laos'},
			     { value:"LV",  displayName : 'Latvia'},
			     { value:"LB",  displayName : 'Lebanon'},
			     { value:"LS",  displayName : 'Lesotho'},
			     { value:"LR",  displayName : 'Liberia'},
			     { value:"LY",  displayName : 'Libya'},
			     { value:"LI",  displayName : 'Liechtenstein'},
			     { value:"LT",  displayName : 'Lithuania'},
			     { value:"LU",  displayName : 'Luxembourg'},
			     { value:"MO",  displayName : 'Macau SAR China'},
			     { value:"MK",  displayName : 'Macedonia'},
			     { value:"MG",  displayName : 'Madagascar'},
			     { value:"MW",  displayName : 'Malawi'},
			     { value:"MY",  displayName : 'Malaysia'},
			     { value:"MV",  displayName : 'Maldives'},
			     { value:"ML",  displayName : 'Mali'},
			     { value:"MT",  displayName : 'Malta'},
			     { value:"MH",  displayName : 'Marshall Islands'},
			     { value:"MQ",  displayName : 'Martinique'},
			     { value:"MR",  displayName : 'Mauritania'},
			     { value:"MU",  displayName : 'Mauritius'},
			     { value:"YT",  displayName : 'Mayotte'},
			     { value:"MX",  displayName : 'Mexico'},
			     { value:"FM",  displayName : 'Micronesia'},
			     { value:"MD",  displayName : 'Moldova'},
			     { value:"MC",  displayName : 'Monaco'},
			     { value:"MN",  displayName : 'Mongolia'},
			     { value:"ME",  displayName : 'Montenegro'},
			     { value:"MS",  displayName : 'Montserrat'},
			     { value:"MA",  displayName : 'Morocco'},
			     { value:"MZ",  displayName : 'Mozambique'},
			     { value:"MM",  displayName : 'Myanmar [Burma]'},
			     { value:"NA",  displayName : 'Namibia'},
			     { value:"NR",  displayName : 'Nauru'},
			     { value:"NP",  displayName : 'Nepal'},
			     { value:"NL",  displayName : 'Netherlands'},
			     { value:"AN",  displayName : 'Netherlands Antilles'},
			     { value:"NC",  displayName : 'New Caledonia'},
			     { value:"NZ",  displayName : 'New Zealand'},
			     { value:"NI",  displayName : 'Nicaragua'},
			     { value:"NE",  displayName : 'Niger'},
			     { value:"NG",  displayName : 'Nigeria'},
			     { value:"NU",  displayName : 'Niue'},
			     { value:"NF",  displayName : 'Norfolk Island'},
			     { value:"KP",  displayName : 'North Korea'},
			     { value:"MP",  displayName : 'Northern Mariana Islands'},
			     { value:"NO",  displayName : 'Norway'},
			     { value:"OM",  displayName : 'Oman'},
			     { value:"PK",  displayName : 'Pakistan'},
			     { value:"PW",  displayName : 'Palau'},
			     { value:"PS",  displayName : 'Palestinian Territories'},
			     { value:"PA",  displayName : 'Panama'},
			     { value:"PG",  displayName : 'Papua New Guinea'},
			     { value:"PY",  displayName : 'Paraguay'},
			     { value:"PE",  displayName : 'Peru'},
			     { value:"PH",  displayName : 'Philippines'},
			     { value:"PN",  displayName : 'Pitcairn Islands'},
			     { value:"PL",  displayName : 'Poland'},
			     { value:"PT",  displayName : 'Portugal'},
			     { value:"PR",  displayName : 'Puerto Rico'},
			     { value:"QA",  displayName : 'Qatar'},
			     { value:"RO",  displayName : 'Romania'},
			     { value:"RU",  displayName : 'Russia'},
			     { value:"RW",  displayName : 'Rwanda'},
			     { value:"RE",  displayName : 'Réunion'},
			     { value:"SH",  displayName : 'Saint Helena'},
			     { value:"KN",  displayName : 'Saint Kitts and Nevis'},
			     { value:"LC",  displayName : 'Saint Lucia'},
			     { value:"PM",  displayName : 'Saint Pierre and Miquelon'},
			     { value:"VC",  displayName : 'Saint Vincent and the Grenadines'},
			     { value:"WS",  displayName : 'Samoa'},
			     { value:"SM",  displayName : 'San Marino'},
			     { value:"SA",  displayName : 'Saudi Arabia'},
			     { value:"SN",  displayName : 'Senegal'},
			     { value:"YU",  displayName : 'Serbia'},
			     { value:"CS",  displayName : 'Serbia and Montenegro'},
			     { value:"SC",  displayName : 'Seychelles'},
			     { value:"SL",  displayName : 'Sierra Leone'},
			     { value:"SG",  displayName : 'Singapore'},
			     { value:"SK",  displayName : 'Slovakia'},
			     { value:"SI",  displayName : 'Slovenia'},
			     { value:"SB",  displayName : 'Solomon Islands'},
			     { value:"SO",  displayName : 'Somalia'},
			     { value:"ZA",  displayName : 'South Africa'},
			     { value:"GS",  displayName : 'South Georgia and the South Sandwich Islands'},
			     { value:"KR",  displayName : 'South Korea'},
			     { value:"ES",  displayName : 'Spain'},
			     { value:"LK",  displayName : 'Sri Lanka'},
			     { value:"SD",  displayName : 'Sudan'},
			     { value:"SR",  displayName : 'Suriname'},
			     { value:"SJ",  displayName : 'Svalbard and Jan Mayen'},
			     { value:"SZ",  displayName : 'Swaziland'},
			     { value:"SE",  displayName : 'Sweden'},
			     { value:"CH",  displayName : 'Switzerland'},
			     { value:"SY",  displayName : 'Syria'},
			     { value:"ST",  displayName : 'São Tomé and Príncipe'},
			     { value:"TW",  displayName : 'Taiwan'},
			     { value:"TJ",  displayName : 'Tajikistan'},
			     { value:"TZ",  displayName : 'Tanzania'},
			     { value:"TH",  displayName : 'Thailand'},
			     { value:"TP",  displayName : 'Timor-Leste'},
			     { value:"TG",  displayName : 'Togo'},
			     { value:"TK",  displayName : 'Tokelau'},
			     { value:"TO",  displayName : 'Tonga'},
			     { value:"TT",  displayName : 'Trinidad and Tobago'},
			     { value:"TN",  displayName : 'Tunisia'},
			     { value:"TR",  displayName : 'Turkey'},
			     { value:"TM",  displayName : 'Turkmenistan'},
			     { value:"TC",  displayName : 'Turks and Caicos Islands'},
			     { value:"TV",  displayName : 'Tuvalu'},
			     { value:"UM",  displayName : 'U.S. Minor Outlying Islands'},
			     { value:"VI",  displayName : 'U.S. Virgin Islands'},
			     { value:"UG",  displayName : 'Uganda'},
			     { value:"UA",  displayName : 'Ukraine'},
			     { value:"AE",  displayName : 'United Arab Emirates'},
			     { value:"GB",  displayName : 'United Kingdom'},
				 { value:"US",  displayName : 'United States'},
				 { value:"UY",  displayName : 'Uruguay'},
				 { value:"UZ",  displayName : 'Uzbekistan'},
				 { value:"VU",  displayName : 'Vanuatu'},
				 { value:"VA",  displayName : 'Vatican City'},
				 { value:"VE",  displayName : 'Venezuela'},
				 { value:"VN",  displayName : 'Vietnam'},
				 { value:"WF",  displayName : 'Wallis and Futuna'},
				 { value:"EH",  displayName : 'Western Sahara'},
				 { value:"YE",  displayName : 'Yemen'},
				 { value:"ZM",  displayName : 'Zambia'},
				 { value:"ZW",  displayName : 'Zimbabwe'},
				 { value:"AX",  displayName : 'Åland Islands'} 
			];

				scope.defaultDateFormat = {
					df : 'Default'
				};
				scope.dateFormats = [ {
					value : 'Default',
					displayName : 'Default'
				}, {
                    value: 'dd/MMM/yyyy',
                    displayName: 'dd/MMM/yyyy'
                }, {
                    value: 'MMM/dd/yyyy',
                    displayName: 'MMM/dd/yyyy'
                }, {
                    value: 'dd/MM/yyyy',
                    displayName: 'dd/MM/yyyy'
                }, {
                    value: 'MM/dd/yyyy',
                    displayName: 'MM/dd/yyyy'
                },{
                    value: 'yyyy/MM/dd',
                    displayName: 'yyyy/MM/dd'
                },{
                    value: 'dd.MMM.yyyy',
                    displayName: 'dd.MMM.yyyy'
                },{
                    value: 'MMM.dd.yyyy',
                    displayName: 'MMM.dd.yyyy'
                }, {
                    value: 'dd.MM.yyyy',
                    displayName: 'dd.MM.yyyy'
                }, {
                    value: 'MM.dd.yyyy',
                    displayName: 'MM.dd.yyyy'
                }, {
                    value: 'yyyy.MM.dd',
                    displayName: 'yyyy.MM.dd'
                }, {
                    value: 'dd-MMM-yyyy',
                    displayName: 'dd-MMM-yyyy'
                }, {
                    value: 'MMM-dd-yyyy',
                    displayName: 'MMM-dd-yyyy'
                }, {
                    value: 'dd-MM-yyyy',
                    displayName: 'dd-MM-yyyy'
                }, {
                    value: 'MM-dd-yyyy',
                    displayName: 'MM-dd-yyyy'
                }, {
					value : 'yyyy-MM-dd',
					displayName : 'yyyy-MM-dd'
                }];

				scope.defaultTimeFormat = {
					tf : 'Default'
				};
				scope.timeFormats = [ {
					value : 'Default',
					displayName : 'Default'
				}, {
					value : 'HH:mm:ss',
					displayName : 'HH:mm:ss'
                }, {
                    value: 'hh:mm:ss a',
                    displayName: 'hh:mm:ss a'
                }, {
                    value: 'a hh:mm:ss',
                    displayName: 'a hh:mm:ss'
                }, {
                    value: 'hh:mm:ss.a',
                    displayName: 'hh:mm:ss.a'
                }, {                
                    value: 'hh:mm:ss.SSS a',
                    displayName: 'hh:mm:ss.SSS a'
                }, {
                    value: 'HH:mm:ss.SSS',
                    displayName: 'HH:mm:ss.SSS'
                }];

				scope.defaultTimeZone = {
					tz : 'Default'
				};
				scope.timeZones = BC_CONSTANTS.TIMEZONE_CONSTANTS;

				scope.defaultNumberFormat = {
					nf : 'Default'
				};
				scope.numberFormats = [ 
                    {value : 'Default', displayName : 'Default'}, 
                    {value : '##.##', displayName : '##.##'},
                    {value: "#,##0.###;#,##0.###-", displayName: "#,##0.###;#,##0.###-"},
                    {value: "#,##0.###;-#,##0.###", displayName: "#,##0.###;-#,##0.###"},
                    {value: "#,##0.###;#,##0.###", displayName: "#,##0.###;#,##0.###"},
                    {value: "#,##0.##;-#,##0.##", displayName: "#,##0.##;-#,##0.##"},
                    {value: "##,##0.##;-##,##0.##", displayName: "##,##0.##;-##,##0.##"},
                    {value: "#,##0.###;(#,##0.###)", displayName: "#,##0.###;(#,##0.###)"}
                ];

				scope.defaultCurrencyFormat = {
					cf : 'Default'
				};
                scope.currencyFormats = [ 
                    {value : 'Default', displayName : 'Default'}, 
                    {value : '$##.##', displayName : '$##.##'},
                    {value:"$ #,##0.###;$ #,##0.###-", displayName:"$ #,##0.###;$ #,##0.###-"},
                    {value:"$ #,##0.00;-$ #,##0.00", displayName:"$ #,##0.00;-$ #,##0.00"},
                    {value:"#,##0.## $;-#,##0.## $", displayName:"#,##0.## $;-#,##0.## $"},
                    {value:"$#,##0;-$#,##0", displayName:"$#,##0;-$#,##0"},
                    {value:"$#,##0.00;$-#,##0.00", displayName:"$#,##0.00;$-#,##0.00"},
                    {value:"$#,##0.00;-$#,##0.00", displayName:"$#,##0.00;-$#,##0.00"},
                    {value:"$#,##0.00;($#,##0.00)", displayName:"$#,##0.00;($#,##0.00)"},
                    {value:"$#,##0.##;-$#,##0.##", displayName:"$#,##0.##;-$#,##0.##"},
                    {value:"$ #,##0;-$ #,##0", displayName:"$ #,##0;-$ #,##0"},
                    {value:"$ #,##0.00;$ -#,##0.00", displayName:"$ #,##0.00;$ -#,##0.00"},
                    {value:"$ #,##0.00;$-#,##0.00", displayName:"$ #,##0.00;$-#,##0.00"},
                    {value:"#,##0.00 $;-#,##0.00 $", displayName:"#,##0.00 $;-#,##0.00 $"},
                    {value:"#,##0 $;-#,##0 $", displayName:"#,##0 $;-#,##0 $"},
                    {value:"$ #,##0.00;($#,##0.00)", displayName:"$ #,##0.00;($#,##0.00)"},
                    {value:"$#,##0.00;$ -#,##0.00", displayName:"$#,##0.00;$ -#,##0.00"},
                    {value:"#,##0.00 $;(#,##0.00$)", displayName:"#,##0.00 $;(#,##0.00$)"},
                    {value:"$ #,##0.##;-$ #,##0.##", displayName:"$ #,##0.##;-$ #,##0.##"},
                    {value:"$ #,##0.00;$ #,##0.00-", displayName:"$ #,##0.00;$ #,##0.00-"},
                    {value:"#,##0.##$;-#,##0.##$", displayName:"#,##0.##$;-#,##0.##$"}
                ];
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
			},

			/**
			 * @Override
			 */
			defineListeners : function() {
				this._super();
			},
			
			getUserProfile : function(eventbus, scope) {
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserProfile"));
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PROFILE_GET.url));
				this.restClient
						.invoke(
								REST_URLS.USER_PROFILE_GET,
								function(response) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_GET.url).replace("{1}", JSON.stringify(response)));
									scope.userProfile = scope.setDefaultProfileValues(response);
								},
								function(response, status, headers, config,
										$scope) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_GET.url).replace("{1}", JSON.stringify(response)));
									scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_GET.url,"source":scope.instance});
								}, null, null, null, this.userId);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserProfile"));
			},

			getProfilePic : function(eventbus, scope) {
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProfilePic"));
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROFILE_PIC_GET.url));
				this.restClient
						.invoke(
								REST_URLS.PROFILE_PIC_GET,
								function(response) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.PROFILE_PIC_GET.url).replace("{1}", JSON.stringify(response)));
									scope.profilePicResp = response;
								},
								function(response, status, headers, config,
										$scope) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.PROFILE_PIC_GET.url).replace("{1}", JSON.stringify(response)));
									scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_GET.url,"source":scope.instance});
								});
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getProfilePic"));
			},

			getUserRoles : function(eventbus, scope) {
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserRoles"));
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PROFILE_ROLES.url));
				this.restClient
						.invoke(
								REST_URLS.USER_PROFILE_ROLES,
								function(response) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_ROLES.url).replace("{1}", JSON.stringify(response)));
									if(typeof response !="undefined" && typeof response.principalList !="undefined"){
										if(typeof response.principalList =="string"){
											scope.roles =[];
											scope.roles.push(response.principalList);
										}else{
											scope.roles = response.principalList;
										}
										scope.isRolesAvailable=true;
									}
									else{
										scope.roles=[];
										scope.isRolesAvailable=false;
									}
								},
								function(response, status, headers, config,
										$scope) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_ROLES.url).replace("{1}", JSON.stringify(response)));
									scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_ROLES.url,"source":scope.instance});
								}, null, null, null, null);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserRoles"));
			},

			getUserGroups : function(eventbus, scope) {
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserGroups"));
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PROFILE_GROUPS.url));
				this.restClient
						.invoke(
								REST_URLS.USER_PROFILE_GROUPS,
								function(response) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_GROUPS.url).replace("{1}", JSON.stringify(response)));
									if(typeof response !="undefined" && typeof response.principalList !="undefined"){
										if(typeof response.principalList =="string" ){
											scope.groups = [];
											scope.groups.push(response.principalList);
										}else {
											scope.groups = response.principalList;
										}
										scope.isGroupsAvailable=true;
									}
									else{
										scope.groups=[];
										scope.isGroupsAvailable=false;
									}
								},
								function(response, status, headers, config,
										$scope) {
									scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_GROUPS.url).replace("{1}", JSON.stringify(response)));
									scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_GROUPS.url,"source":scope.instance});
								}, null, null, null, null);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserGroups"));
			},

			defineScope : function() {
				this.$scope.instance = "ProfileController";
				this.$scope.restClient = this.restClient;
				this.$scope.eventBus = this.eventBus;
				this.$scope.chartURL = this.chartURL;
				this.$scope.scope = this.$scope;
				this.$scope.scope.jsonData = {};
				
				this.$scope.getUserProfilePicURL = function(userId) {
					var scope = this.scope;
					if (!(scope.profilePicMap != null && scope.profilePicMap.userId)) {
						scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
					};
				};
				
				this.$scope.showTooltip = function(message){
					var scope = this.scope;
					return scope.tooltipMessage = TooltipConstants[message];
				};
				
				this.$scope.resetDefaultProfileValues = function(userProfile){
					var scope = this.scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","resetDefaultProfileValues"));
					
					if(userProfile.defaultCurrencyFormat==UIConstants.PROFILE_DEFAULT_VALUE){
						userProfile.defaultCurrencyFormat= "";
					}
					if(userProfile.defaultDateFormat==UIConstants.PROFILE_DEFAULT_VALUE){
						userProfile.defaultDateFormat= "";
					}
					if(userProfile.defaultNumberFormat==UIConstants.PROFILE_DEFAULT_VALUE){
						userProfile.defaultNumberFormat= "";
					}
					if(userProfile.defaultTimeFormat==UIConstants.PROFILE_DEFAULT_VALUE){
						userProfile.defaultTimeFormat= "";
					}
					if(userProfile.defaultTimeZone==UIConstants.PROFILE_DEFAULT_VALUE){
						userProfile.defaultTimeZone= "";
					}
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","resetDefaultProfileValues"));
					return userProfile;
				};
				this.$scope.setDefaultProfileValues = function(userProfile){
					var scope = this.scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setDefaultProfileValues"));
					if(scope.utilService.isEmpty(userProfile.defaultCurrencyFormat) || scope.utilService.isUnDefined(userProfile.defaultCurrencyFormat)){
						userProfile.defaultCurrencyFormat= UIConstants.PROFILE_DEFAULT_VALUE;
					}
					if(scope.utilService.isEmpty(userProfile.defaultDateFormat) || scope.utilService.isUnDefined(userProfile.defaultDateFormat)){
						userProfile.defaultDateFormat= UIConstants.PROFILE_DEFAULT_VALUE;
					}
					if(scope.utilService.isEmpty(userProfile.defaultNumberFormat) || scope.utilService.isUnDefined(userProfile.defaultNumberFormat)){
						userProfile.defaultNumberFormat= UIConstants.PROFILE_DEFAULT_VALUE;
					}
					if(scope.utilService.isEmpty(userProfile.defaultTimeFormat) || scope.utilService.isUnDefined(userProfile.defaultTimeFormat)){
						userProfile.defaultTimeFormat= UIConstants.PROFILE_DEFAULT_VALUE;
					}
					if(scope.utilService.isEmpty(userProfile.defaultTimeZone) || scope.utilService.isUnDefined(userProfile.defaultTimeZone)){
						userProfile.defaultTimeZone= UIConstants.PROFILE_DEFAULT_VALUE;
					}
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setDefaultProfileValues"));
					return userProfile;
				};

				this.$scope.updateUserProfile = function(userProfile, userID) {
					var scope = this.scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateUserProfile"));
					userProfile = scope.resetDefaultProfileValues(userProfile);
					scope.jsonData = angular.copy(userProfile);
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PROFILE_POST.url));
					this.restClient
							.invoke(
									REST_URLS.USER_PROFILE_POST,
									function(response, status, headers, config,
											scope) {
										scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_POST.url).replace("{1}", JSON.stringify(response)));
										scope.userProfile = scope.setDefaultProfileValues(response);
										scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.PROFILE_UPDATED);
									},
									function(response, status, headers, config,
											scope) {
										scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_POST.url).replace("{1}", JSON.stringify(response)));
										scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_POST.url,"source":scope.instance});
									}, null, scope.jsonData, scope, userID);
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateUserProfile"));
				};

				this.$scope.onFileSelect = function(file) {
					var scope = this.scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateUserProfile"));
					scope.imageDataUrl = imageDataUrl;
					var reader = new FileReader();
					if (file) {
						var blob = new Blob(file);
						reader.readAsBinaryString(blob);
					}

					reader.onload = function() {
						var binaryData = reader.result;

						var encodedData = btoa(binaryData);

					};
				};

				this.$scope.updateProfilePic = function(userID) {
					var scope = this.scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateProfilePic"));
					if(typeof imageUrl =="undefined"){
						// Fix for SBP-600 (Issue-8)
						scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.INVALID_PROFILE_PIC);
						return;
					}
					var userProfile = scope.resetDefaultProfileValues(scope.userProfile);
					var jsonData = angular.copy(userProfile);
					
					jsonData["profilePic"] = imageUrl;
					jsonData["profilePicMimeType"] = "image/jpeg";
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PROFILE_POST.url));
					scope.restClient.invoke(REST_URLS.USER_PROFILE_POST,
							function(response, status, headers, config, scope) {
								scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_POST.url).replace("{1}", JSON.stringify(response)));
								scope.userProfile = response;
								window.location.reload();

							}, function(response, status, headers, config,
									scope) {
								scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_PROFILE_POST.url).replace("{1}", JSON.stringify(response)));
								scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR + REST_URLS.USER_PROFILE_POST + " " + userID,"source":scope.instance});
							}, null, jsonData, scope, userID);
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateProfilePic"));
				};
				
			
			}

		});

ProfileController.$inject = [ '$scope', 'RestServiceProvider', 'EventBus',
		'$routeParams', '$log','SharedService', 'UtilService' ];